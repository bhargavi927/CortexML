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

@app.route('/train', methods=['POST'])
def train_models():
    # Support both JSON and Multipart Form Data
    if request.is_json:
        data = request.json
        file_name = data.get('file_name')
        target_column = data.get('target_column')
        file_path = os.path.join(UPLOAD_FOLDER, file_name) if file_name else None
    else:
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
    
    if not os.path.exists(file_path):
        return jsonify({"error": f"File source not found"}), 404
    
    try:
        # 1. Detection & Extraction
        df = pd.read_csv(file_path)
        problem_type = detect_problem_type(df, target_column)
        
        analyzer = DatasetAnalyzer(file_path)
        dataset_info = analyzer.get_summary()
        
        # 2. Training
        trainer = ModelTrainer(file_path, target_column, problem_type)
        training_results = trainer.train_all()
        
        if 'error' in training_results:
            return jsonify({
                "error": training_results['error'],
                "logs": training_results.get('logs', []),
                "traceback": training_results.get('traceback', '')
            }), 400
            
        # 3. Merge Response
        response = {
            "dataset_info": dataset_info,
            "leaderboard": training_results['leaderboard'],
            "best_model": training_results['best_model'],
            "correlations": training_results.get('correlations', {}),
            "logs": training_results['logs'],
            "problem_type": problem_type
        }
        
        return jsonify(response), 200
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
