import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    r2_score, mean_absolute_error, mean_squared_error, confusion_matrix
)

# Models
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

class ModelTrainer:
    """
    Finalized Robust Training Pipeline.
    Strict enforcement of numeric targets for Regression.
    """
    def __init__(self, file_path, target_column, problem_type, train_percentage=80, random_state=42):
        self.file_path = file_path
        self.target_column = target_column
        self.problem_type = problem_type
        self.train_percentage = float(train_percentage)
        self.test_percentage = 100.0 - self.train_percentage
        self.test_size = self.test_percentage / 100.0
        self.random_state = random_state
        self.logs = []
        
        if self.problem_type == "classification":
            self.models = {
                "Logistic Regression": Pipeline([
                    ("scaler", StandardScaler(with_mean=False)),
                    ("clf", LogisticRegression(max_iter=300, solver="lbfgs", n_jobs=-1)),
                ]),
                "Random Forest": RandomForestClassifier(n_estimators=100, n_jobs=-1),
                "Decision Tree": DecisionTreeClassifier()
            }
            self.best_metric_key = "f1_score"
        else:
            self.models = {
                "Linear Regression": LinearRegression(),
                "Random Forest Regressor": RandomForestRegressor(n_estimators=100, n_jobs=-1),
                "Decision Tree Regressor": DecisionTreeRegressor()
            }
            self.best_metric_key = "r2_score"

    def _log(self, message):
        self.logs.append(message)

    def train_all(self):
        self._log(f"[INFO] Initializing Pipeline Mode: {self.problem_type.upper()}")
        self._log(f"[INFO] Split Lock: {self.train_percentage:.0f}% train / {self.test_percentage:.0f}% test")
        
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
            X_raw = df.drop(columns=[self._target])
            y = df[self._target]
            self._log(f"[DEBUG] y series dtype: {y.dtype}")
            self._log(f"[DEBUG] y series head: {y.head().tolist()}")
            
            # Regression targets MUST be float
            if self.problem_type == "regression":
                y = pd.to_numeric(y, errors='coerce')
                # Drop any NaNs that might have appeared in target during forced numeric conversion
                valid_idx = y.notna()
                self._log(f"[DEBUG] Target valid indices: {valid_idx.sum()} / {len(y)}")
                X_raw = X_raw[valid_idx]
                y = y[valid_idx].astype(float)
            
            if len(y) == 0:
                return {"error": "Target vector is non-numeric.", "logs": self.logs}

            if X_raw.shape[1] == 0:
                self._log("[ERROR] No predictive vectors remain after feature optimization.")
                return {"error": "Insufficient related features for the target path.", "logs": self.logs}
            
            stratify = None
            class_label_values = []
            class_labels = []
            if self.problem_type == "classification":
                try:
                    class_label_values = sorted(pd.unique(y))
                except Exception:
                    class_label_values = list(pd.unique(y))
                class_labels = [str(c) for c in class_label_values]

                class_counts = y.value_counts(dropna=False)
                test_rows_estimate = int(np.ceil(len(y) * self.test_size))
                train_rows_estimate = len(y) - test_rows_estimate
                can_stratify = (
                    len(class_counts) > 1
                    and class_counts.min() >= 2
                    and test_rows_estimate >= len(class_counts)
                    and train_rows_estimate >= len(class_counts)
                )
                if can_stratify:
                    stratify = y
                    self._log("[INFO] Stratified split enabled for class balance.")
                else:
                    self._log("[WARN] Stratified split skipped; dataset is too small or class counts are sparse.")

            X_train_raw, X_test_raw, y_train, y_test = train_test_split(
                X_raw,
                y,
                test_size=self.test_size,
                random_state=self.random_state,
                stratify=stratify,
            )

            X_train = pd.get_dummies(X_train_raw, drop_first=True)
            X_test = pd.get_dummies(X_test_raw, drop_first=True)
            X_test = X_test.reindex(columns=X_train.columns, fill_value=0)
            X_train = X_train.astype(float)
            X_test = X_test.astype(float)

            if X_train.shape[1] == 0:
                self._log("[ERROR] No predictive vectors remain after train-only encoding.")
                return {"error": "Insufficient related features for the target path.", "logs": self.logs}

            split_info = {
                "train_percentage": round(float(self.train_percentage), 2),
                "test_percentage": round(float(self.test_percentage), 2),
                "train_rows": int(len(y_train)),
                "test_rows": int(len(y_test)),
                "random_state": int(self.random_state),
                "stratified": bool(stratify is not None),
            }

            self._log(f"[INFO] Neural Space: {X_train.shape[1]} active vectors")
            self._log(f"[INFO] Data Isolation: fit on {split_info['train_rows']} train rows; evaluate on {split_info['test_rows']} untouched test rows")

            results = []
            fitted_models = {}
            for name, model in self.models.items():
                self._log(f"[PROCESS] Syncing {name}...")
                try:
                    model.fit(X_train, y_train)
                    preds = model.predict(X_test)
                    train_preds = model.predict(X_train)
                    fitted_models[name] = model

                    if self.problem_type == "classification":
                        cm = confusion_matrix(y_test, preds, labels=class_label_values).tolist()
                        metrics = {
                            "model": name,
                            "accuracy": round(float(accuracy_score(y_test, preds)), 4),
                            "precision": round(float(precision_score(y_test, preds, average='weighted', zero_division=0)), 4),
                            "recall": round(float(recall_score(y_test, preds, average='weighted', zero_division=0)), 4),
                            "f1_score": round(float(f1_score(y_test, preds, average='weighted', zero_division=0)), 4),
                            "confusion_matrix": cm,
                            "predictions": {
                                "actual": [str(v) for v in y_test.tolist()][:500],
                                "predicted": [str(v) for v in preds.tolist()][:500],
                            },
                            "train_metrics": {
                                "accuracy": round(float(accuracy_score(y_train, train_preds)), 4),
                                "precision": round(float(precision_score(y_train, train_preds, average='weighted', zero_division=0)), 4),
                                "recall": round(float(recall_score(y_train, train_preds, average='weighted', zero_division=0)), 4),
                                "f1_score": round(float(f1_score(y_train, train_preds, average='weighted', zero_division=0)), 4),
                            },
                        }
                    else:
                        mse = mean_squared_error(y_test, preds)
                        train_mse = mean_squared_error(y_train, train_preds)
                        metrics = {
                            "model": name,
                            "r2_score": round(float(r2_score(y_test, preds)), 4),
                            "mae": round(float(mean_absolute_error(y_test, preds)), 4),
                            "mse": round(float(mse), 4),
                            "rmse": round(float(np.sqrt(mse)), 4),
                            "predictions": {
                                "actual": [float(v) for v in y_test.tolist()][:500],
                                "predicted": [float(v) for v in preds.tolist()][:500],
                            },
                            "train_metrics": {
                                "r2_score": round(float(r2_score(y_train, train_preds)), 4),
                                "mae": round(float(mean_absolute_error(y_train, train_preds)), 4),
                                "mse": round(float(train_mse), 4),
                                "rmse": round(float(np.sqrt(train_mse)), 4),
                            },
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
                best_name = best["model"]
                best_fitted = fitted_models.get(best_name)
                feature_names = list(X_train.columns)

                # Feature importance / coefficients
                feature_importances = None
                coefficients = None
                intercept = None
                regression_equation = None
                try:
                    inner = best_fitted
                    # Unwrap pipeline
                    if isinstance(inner, Pipeline):
                        inner = inner.named_steps.get("clf") or list(inner.named_steps.values())[-1]
                    if hasattr(inner, "feature_importances_"):
                        fi = inner.feature_importances_
                        feature_importances = [
                            {"feature": str(feature_names[i]), "importance": round(float(fi[i]), 6)}
                            for i in range(len(feature_names))
                        ]
                        feature_importances.sort(key=lambda x: x["importance"], reverse=True)
                    elif hasattr(inner, "coef_"):
                        coef = inner.coef_
                        if hasattr(coef, "ndim") and coef.ndim > 1:
                            coef_flat = np.mean(np.abs(coef), axis=0)
                        else:
                            coef_flat = np.array(coef).ravel()
                        coefficients = [
                            {"feature": str(feature_names[i]), "coef": round(float(coef_flat[i]), 6)}
                            for i in range(min(len(feature_names), len(coef_flat)))
                        ]
                        if hasattr(inner, "intercept_"):
                            try:
                                intercept = float(np.array(inner.intercept_).ravel()[0])
                            except Exception:
                                intercept = float(inner.intercept_)
                        # Regression equation string for LinearRegression
                        if self.problem_type == "regression" and intercept is not None:
                            terms = [f"{intercept:.4f}"]
                            sorted_c = sorted(coefficients, key=lambda x: abs(x["coef"]), reverse=True)[:8]
                            for c in sorted_c:
                                sign = "+" if c["coef"] >= 0 else "-"
                                terms.append(f" {sign} {abs(c['coef']):.4f} · {c['feature']}")
                            regression_equation = f"y = {''.join(terms)}"
                except Exception as e:
                    self._log(f"[DEBUG] Feature analysis skipped: {e}")

                best_model = {
                    "name": best["model"],
                    "score": best[self.best_metric_key],
                    "primary_metric": self.best_metric_key,
                    "confusion_matrix": best.get("confusion_matrix"),
                    "class_labels": class_labels,
                    "predictions": best.get("predictions"),
                    "train_metrics": best.get("train_metrics"),
                    "feature_importances": feature_importances,
                    "coefficients": coefficients,
                    "intercept": intercept,
                    "regression_equation": regression_equation,
                    "feature_names": feature_names,
                }
                for k, v in best.items():
                    if k not in ["model", "rank", "score", "confusion_matrix", "predictions", "train_metrics"]:
                        best_model[k] = v
                self._log(f"[FINALIZE] Deployment ready: {best_model['name']}")

            for entry in leaderboard:
                entry.pop("predictions", None)
                entry.pop("confusion_matrix", None)
                entry.pop("train_metrics", None)
                
            return {
                "problem_type": self.problem_type,
                "leaderboard": leaderboard,
                "best_model": best_model,
                "correlations": df.corr(numeric_only=True).fillna(0).to_dict(),
                "logs": self.logs,
                "split_info": split_info,
                "dataset_info": {"rows": len(df), "columns": len(df.columns)}
            }
        except Exception as e:
            import traceback
            return {"error": str(e), "logs": self.logs, "traceback": traceback.format_exc()}
