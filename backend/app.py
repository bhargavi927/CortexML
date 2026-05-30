from flask import Flask, request, jsonify
from flask_cors import CORS
from dataset_analyzer import DatasetAnalyzer, detect_problem_type
from model_trainer import ModelTrainer
from utils import allowed_file, get_upload_path
import os
import pandas as pd

app = Flask(__name__)
CORS(app) # Enable CORS for all routes

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def parse_split_config(data):
    train_raw = data.get('train_percentage') or data.get('train_percent') or data.get('train_size')
    test_raw = data.get('test_percentage') or data.get('test_percent') or data.get('test_size')

    if train_raw in (None, '') and test_raw in (None, ''):
        train_percentage = 80.0
        test_percentage = 20.0
    elif train_raw in (None, ''):
        test_percentage = float(test_raw)
        train_percentage = 100.0 - test_percentage
    elif test_raw in (None, ''):
        train_percentage = float(train_raw)
        test_percentage = 100.0 - train_percentage
    else:
        train_percentage = float(train_raw)
        test_percentage = float(test_raw)

    if train_percentage <= 0 or test_percentage <= 0:
        raise ValueError("Training and testing percentages must be greater than 0.")
    if train_percentage < 5 or test_percentage < 5:
        raise ValueError("Training and testing splits must each be at least 5%.")
    if abs((train_percentage + test_percentage) - 100.0) > 0.01:
        raise ValueError("Training and testing percentages must add up to 100%.")

    return train_percentage, test_percentage

@app.route('/', methods=['GET'])
def health_check():
    return jsonify({"status": "online", "message": "NeuroLens Backend is active"}), 200

@app.route('/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    
    if file and allowed_file(file.filename):
        file_path = get_upload_path(file.filename, BASE_DIR)
        file.save(file_path)
        
        try:
            analyzer = DatasetAnalyzer(file_path)
            summary = analyzer.get_summary()
            return jsonify({
                "message": "File uploaded successfully",
                "dataset": summary
            }), 200
        except Exception as e:
            return jsonify({"error": str(e)}), 500
    
    return jsonify({"error": "File type not allowed"}), 400

@app.route('/columns', methods=['POST'])
def analyze_columns():
    file = request.files.get('file')
    if not file:
        return jsonify({"error": "File required"}), 400
    try:
        df = pd.read_csv(file)
        df.columns = [c.strip().strip('"').strip("'") for c in df.columns]
        n = len(df)
        cols = []
        for c in df.columns:
            s = df[c]
            dtype = str(s.dtype)
            unique = int(s.nunique(dropna=True))
            missing = int(s.isna().sum())
            is_numeric = pd.api.types.is_numeric_dtype(s)

            if is_numeric and unique >= 20:
                suggested = "regression"
                role = "Numeric \u2014 suitable as Regression target or feature"
            elif unique <= 1:
                suggested = "constant"
                role = "Constant \u2014 not useful, will be dropped"
            elif (not is_numeric) and unique > min(100, n * 0.5):
                suggested = "identifier"
                role = "High-cardinality text \u2014 likely ID/date, will be dropped"
            elif unique == 2:
                suggested = "classification"
                role = "Binary \u2014 ideal Classification target"
            elif unique < 20:
                suggested = "classification"
                role = "Categorical \u2014 suitable as Classification target"
            else:
                suggested = "feature"
                role = "Feature \u2014 used as predictor"

            sample = s.dropna().astype(str).head(3).tolist()
            cols.append({
                "name": c,
                "dtype": dtype,
                "unique": unique,
                "missing": missing,
                "suggested": suggested,
                "role": role,
                "sample": sample,
            })
        return jsonify({"rows": n, "columns": cols}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/detect', methods=['POST'])
def detect_type():
    file = request.files.get('file')
    target_column = request.form.get('target')
    if not file or not target_column:
        return jsonify({"error": "File and target required"}), 400
    try:
        df = pd.read_csv(file)
        df.columns = [c.strip().strip('"').strip("'") for c in df.columns]
        target_column = target_column.strip().strip('"').strip("'")
        problem_type = detect_problem_type(df, target_column)
        return jsonify({
            "problem_type": problem_type,
            "target": target_column,
            "unique_values": int(df[target_column].nunique()) if target_column in df.columns else 0,
            "dtype": str(df[target_column].dtype) if target_column in df.columns else "unknown"
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/train', methods=['POST'])
def train_models():
    # Support both JSON and Multipart Form Data
    if request.is_json:
        data = request.json
        file_name = data.get('file_name')
        target_column = data.get('target_column')
        file_path = os.path.join(UPLOAD_FOLDER, file_name) if file_name else None
    else:
        data = request.form
        # Multipart Form Data
        file = request.files.get('file')
        target_column = request.form.get('target')
        if file and file.filename:
            file_path = os.path.join(UPLOAD_FOLDER, file.filename)
            file.save(file_path)
        else:
            file_path = None

    if not file_path or not target_column:
        return jsonify({"error": "File and target column are required"}), 400

    try:
        train_percentage, test_percentage = parse_split_config(data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    
    if not os.path.exists(file_path):
        return jsonify({"error": f"File source not found"}), 404
    
    try:
        # 1. Detection & Extraction
        df = pd.read_csv(file_path)
        problem_type = detect_problem_type(df, target_column)
        
        analyzer = DatasetAnalyzer(file_path)
        dataset_info = analyzer.get_summary()
        
        # 2. Training
        trainer = ModelTrainer(file_path, target_column, problem_type, train_percentage=train_percentage)
        training_results = trainer.train_all()
        
        if 'error' in training_results:
            return jsonify({
                "error": training_results['error'],
                "logs": training_results.get('logs', []),
                "split_info": training_results.get('split_info'),
                "traceback": training_results.get('traceback', '')
            }), 400
            
        # 3. Merge Response
        response = {
            "dataset_info": dataset_info,
            "leaderboard": training_results['leaderboard'],
            "best_model": training_results['best_model'],
            "correlations": training_results.get('correlations', {}),
            "logs": training_results['logs'],
            "split_info": training_results.get('split_info', {
                "train_percentage": train_percentage,
                "test_percentage": test_percentage,
            }),
            "problem_type": problem_type
        }
        
        return jsonify(response), 200
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
