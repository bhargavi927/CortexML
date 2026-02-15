import pandas as pd
import numpy as np
import os
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score, fbeta_score, roc_auc_score,
    r2_score, mean_absolute_error, mean_squared_error, confusion_matrix
)

# Models
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor

class ModelTrainer:
    """
    Finalized Robust Training Pipeline.
    Strict enforcement of numeric targets for Regression.
    """
    def __init__(self, file_path, target_column, problem_type):
        self.file_path = file_path
        self.target_column = target_column
        self.problem_type = problem_type
        self.logs = []
        
        if self.problem_type == "classification":
            self.models = {
                "Logistic Regression": LogisticRegression(max_iter=1000),
                "Random Forest": RandomForestClassifier(n_estimators=100),
                "Decision Tree": DecisionTreeClassifier()
            }
            self.best_metric_key = "f1_score"
        else:
            self.models = {
                "Linear Regression": LinearRegression(),
                "Random Forest Regressor": RandomForestRegressor(n_estimators=100),
                "Decision Tree Regressor": DecisionTreeRegressor()
            }
            self.best_metric_key = "r2_score"

    def _log(self, message):
        self.logs.append(message)

    def train_all(self):
        self._log(f"[INFO] Initializing Pipeline Mode: {self.problem_type.upper()}")
        
        try:
            df = pd.read_csv(self.file_path)
            # Normalize column names: strip spaces and quotes
            df.columns = [c.strip().strip('"').strip("'") for c in df.columns]
            self._target = self.target_column.strip().strip('"').strip("'")
            
            self._log(f"[INFO] Dataset Sync: {df.shape[0]} rows")
            self._log(f"[DEBUG] Normalized Columns: {df.columns.tolist()}")
            self._log(f"[DEBUG] Normalized Target Column: {self._target}")

            # 1. Clean ALL object/string columns aggressively
            for col in df.columns:
                is_obj = df[col].dtype == 'object' or 'string' in str(df[col].dtype).lower() or 'str' in str(df[col].dtype).lower()
                if is_obj:
                    self._log(f"[DEBUG] Processing object/string column: {col} (dtype={df[col].dtype})")
                    raw_sample = df[col].astype(str).iloc[:5].tolist()
                    self._log(f"[DEBUG] Raw sample for {col}: {raw_sample}")
                    
                    cleaned = df[col].astype(str).str.replace(r'[^\d.-]', '', regex=True)
                    converted = pd.to_numeric(cleaned, errors='coerce')
                    
                    num_valid = converted.notna().sum()
                    self._log(f"[DEBUG] {col}: {num_valid} valid numeric signals found out of {len(df)}")
                    
                    # Apply conversion if it's the target OR looks numeric
                    if col == self._target:
                        self._log(f"[INFO] Target vector sanitized: {col}")
                        df[col] = converted
                        self._log(f"[DEBUG] Target column after assignment dtype: {df[col].dtype}")
                    elif num_valid > (len(df) * 0.3):
                        self._log(f"[INFO] Feature vector sanitized: {col}")
                        df[col] = converted
            
            # 2. Optimization and Sanitization
            cols_to_drop = []
            for col in df.columns:
                if col == self._target: continue
                
                # Check for ID-like columns or extreme cardinality in objects
                if df[col].dtype == 'object':
                    if 'date' in col.lower() or 'time' in col.lower() or df[col].nunique() > 100:
                        self._log(f"[DEBUG] Dropping high-cardinality/date vector: {col}")
                        cols_to_drop.append(col)
                
                # Drop near-constant columns
                if df[col].nunique() <= 1:
                    self._log(f"[DEBUG] Dropping constant vector: {col}")
                    cols_to_drop.append(col)
            
            self._log(f"[DEBUG] Targeted removals: {cols_to_drop}")
            df_cleaned = df.drop(columns=cols_to_drop)
            
            # Post-optimization row pruning
            row_count_pre = len(df_cleaned)
            df_final = df_cleaned.dropna()
            row_count_post = len(df_final)
            
            if row_count_post < row_count_pre:
                self._log(f"[INFO] Pruned {row_count_pre - row_count_post} incomplete vectors.")

            if len(df_final) == 0:
                self._log("[ERROR] Critical data loss during sanitization.")
                return {"error": "Zero-data state reached: check for null-dominant vectors.", "logs": self.logs}
            
            df = df_final

            # 3. Target Final Enforcement
            X = pd.get_dummies(df.drop(columns=[self._target]), drop_first=True)
            y = df[self._target]
            self._log(f"[DEBUG] y series dtype: {y.dtype}")
            self._log(f"[DEBUG] y series head: {y.head().tolist()}")
            
            # Regression targets MUST be float
            if self.problem_type == "regression":
                y = pd.to_numeric(y, errors='coerce')
                # Drop any NaNs that might have appeared in target during forced numeric conversion
                valid_idx = y.notna()
                self._log(f"[DEBUG] Target valid indices: {valid_idx.sum()} / {len(y)}")
                X = X[valid_idx]
                y = y[valid_idx].astype(float)
            
            if len(y) == 0:
                return {"error": "Target vector is non-numeric.", "logs": self.logs}
            
            if X.shape[1] == 0:
                self._log("[ERROR] No predictive vectors remain after feature optimization.")
                return {"error": "Insufficient related features for the target path.", "logs": self.logs}
            
            self._log(f"[INFO] Neural Space: {X.shape[1]} active vectors")
            X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
            
            results = []
            for name, model in self.models.items():
                self._log(f"[PROCESS] Syncing {name}...")
                try:
                    model.fit(X_train, y_train)
                    preds = model.predict(X_test)
                    
                    if self.problem_type == "classification":
                        metrics = {
                            "model": name,
                            "accuracy": round(float(accuracy_score(y_test, preds)), 4),
                            "precision": round(float(precision_score(y_test, preds, average='weighted', zero_division=0)), 4),
                            "recall": round(float(recall_score(y_test, preds, average='weighted', zero_division=0)), 4),
                            "f1_score": round(float(f1_score(y_test, preds, average='weighted', zero_division=0)), 4),
                            "confusion_matrix": confusion_matrix(y_test, preds).tolist()
                        }
                    else:
                        mse = mean_squared_error(y_test, preds)
                        metrics = {
                            "model": name,
                            "r2_score": round(float(r2_score(y_test, preds)), 4),
                            "mae": round(float(mean_absolute_error(y_test, preds)), 4),
                            "mse": round(float(mse), 4),
                            "rmse": round(float(np.sqrt(mse)), 4)
                        }
                    results.append(metrics)
                    self._log(f"[SUCCESS] {name} optimized")
                except Exception as e:
                    self._log(f"[WARNING] {name} failure: {str(e)}")
            
            leaderboard = sorted(results, key=lambda x: x.get(self.best_metric_key, -1), reverse=True)
            for i, entry in enumerate(leaderboard):
                entry["rank"] = i + 1
                entry["score"] = entry.get(self.best_metric_key, 0)
                
            best_model = None
            if leaderboard:
                best = leaderboard[0]
                best_model = {
                    "name": best["model"],
                    "score": best[self.best_metric_key],
                    "primary_metric": self.best_metric_key,
                    "confusion_matrix": best.get("confusion_matrix")
                }
                for k, v in best.items():
                    if k not in ["model", "rank", "score", "confusion_matrix"]:
                        best_model[k] = v
                self._log(f"[FINALIZE] Deployment ready: {best_model['name']}")
                
            return {
                "problem_type": self.problem_type,
                "leaderboard": leaderboard,
                "best_model": best_model,
                "correlations": df.corr(numeric_only=True).fillna(0).to_dict(),
                "logs": self.logs,
                "dataset_info": {"rows": len(df), "columns": len(df.columns)}
            }
        except Exception as e:
            import traceback
            return {"error": str(e), "logs": self.logs, "traceback": traceback.format_exc()}
