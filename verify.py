import pandas as pd
from backend.dataset_analyzer import detect_problem_type
from backend.model_trainer import ModelTrainer
import json

def run_metric_test(file_path, target, expected_type):
    print(f"\n>>> Verifying Metrics for {expected_type.upper()} Mode")
    df = pd.read_csv(file_path)
    p_type = detect_problem_type(df, target)
    
    trainer = ModelTrainer(file_path, target, p_type)
    results = trainer.train_all()
    
    print(f"Top Model: {results['best_model']['name']} (Metric: {results['best_model']['primary_metric']} = {results['best_model']['score']})")
    
    print("Leaderboard Sample (First Model Metrics):")
    first_model = results['leaderboard'][0]
    print(json.dumps(first_model, indent=2))
    
    # Assertions for classification
    if expected_type == "classification":
        expected_metrics = ['accuracy', 'precision', 'recall', 'f1_score', 'f2_score', 'roc_auc']
        for m in expected_metrics:
            assert m in first_model, f"Missing metric: {m}"
    
    # Assertions for regression
    if expected_type == "regression":
        expected_metrics = ['r2_score', 'mae', 'mse', 'rmse']
        for m in expected_metrics:
            assert m in first_model, f"Missing metric: {m}"

if __name__ == "__main__":
    # Test Classification Metrics
    run_metric_test('sample.csv', 'target', 'classification')
    
    # Test Regression Metrics
    run_metric_test('regression_sample.csv', 'price', 'regression')
