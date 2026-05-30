import pandas as pd
import os

def detect_problem_type(dataframe, target_column):
    """
    Detects if a problem is classification or regression.
    Logic:
    IF target column is object type OR has less than 20 unique values THEN classification
    ELSE regression
    """
    if target_column not in dataframe.columns:
        return "unknown"
    
    target = dataframe[target_column]
    unique_values = target.nunique()
    
    if target.dtype == 'object' or unique_values < 20:
        return "classification"
    else:
        return "regression"

class DatasetAnalyzer:
    """
    Dataset Analyzer for NeuroLens AutoML.
    """
    def __init__(self, file_path, target_column=None):
        self.file_path = file_path
        self.target_column = target_column
        self.df = None

    def load_data(self):
        if not os.path.exists(self.file_path):
            raise FileNotFoundError(f"File not found: {self.file_path}")
        self.df = pd.read_csv(self.file_path)
        return self.df

    def get_summary(self):
        if self.df is None:
            self.load_data()
        
        problem_type = "analysis_mode"
        if self.target_column:
            problem_type = detect_problem_type(self.df, self.target_column)
            
        summary = {
            "rows": len(self.df),
            "columns": len(self.df.columns),
            "column_names": self.df.columns.tolist(),
            "missing_values_total": int(self.df.isnull().sum().sum()),
            "problem_type": problem_type
        }
        return summary
