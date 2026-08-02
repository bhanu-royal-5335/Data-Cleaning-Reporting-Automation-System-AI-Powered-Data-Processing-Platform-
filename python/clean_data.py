import re
import pandas as pd
import numpy as np
from datetime import datetime

EMAIL_REGEX = r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$'
PHONE_REGEX = r'^\+?[0-9\s\-\(\)\.]{7,20}$'

class DataCleaner:
    def __init__(self, df: pd.DataFrame):
        self.df = df.copy()
        self.original_rows = len(df)
        self.original_cols = len(df.columns)
        self.audit_log = []
        self.stats = {
            "initial_rows": self.original_rows,
            "initial_cols": self.original_cols,
            "missing_values_before": int(self.df.isna().sum().sum()),
            "duplicates_before": int(self.df.duplicated().sum()),
            "invalid_emails_count": 0,
            "invalid_phones_count": 0,
            "invalid_ages_count": 0,
            "negative_values_count": 0,
            "outliers_detected": 0,
            "rows_removed": 0,
            "cols_removed": 0,
            "cleaning_accuracy": 100.0,
            "quality_score": 100.0
        }

    def detect_column_types(self) -> dict:
        """Automatically detect data types for each column."""
        type_mapping = {}
        for col in self.df.columns:
            series = self.df[col].dropna().astype(str).str.strip()
            if len(series) == 0:
                type_mapping[col] = "Empty"
                continue

            # Check if currency
            if series.str.startswith('$').mean() > 0.5 or series.str.contains(r'^\$\d+(?:\.\d+)?$').mean() > 0.3:
                type_mapping[col] = "Currency"
                continue

            # Check if email
            valid_emails = series.apply(lambda x: bool(re.match(EMAIL_REGEX, str(x)))).mean()
            if valid_emails > 0.4:
                type_mapping[col] = "Email"
                continue

            # Check if phone
            valid_phones = series.apply(lambda x: bool(re.match(PHONE_REGEX, str(x)))).mean()
            if valid_phones > 0.4 and col.lower().find('phone') != -1:
                type_mapping[col] = "Phone"
                continue

            # Check if date
            parsed_dates = pd.to_datetime(series, errors='coerce', format='mixed')
            if parsed_dates.notna().mean() > 0.5:
                type_mapping[col] = "Date"
                continue

            # Check numeric
            numeric_vals = pd.to_numeric(series.str.replace(r'[\$,]', '', regex=True), errors='coerce')
            if numeric_vals.notna().mean() > 0.6:
                if (numeric_vals.dropna() % 1 == 0).all():
                    type_mapping[col] = "Integer"
                else:
                    type_mapping[col] = "Float"
                continue

            # Check boolean
            unique_lower = set(series.str.lower().unique())
            if unique_lower.issubset({'true', 'false', '1', '0', 'yes', 'no', 'y', 'n'}):
                type_mapping[col] = "Boolean"
                continue

            type_mapping[col] = "Categorical / String"
        return type_mapping

    def remove_empty_rows_cols(self):
        """Remove completely empty rows and columns."""
        # Remove empty rows
        init_rows = len(self.df)
        self.df.dropna(how='all', inplace=True)
        removed_rows = init_rows - len(self.df)

        # Remove empty columns
        init_cols = len(self.df.columns)
        self.df.dropna(axis=1, how='all', inplace=True)
        removed_cols = init_cols - len(self.df.columns)

        self.stats["rows_removed"] += removed_rows
        self.stats["cols_removed"] += removed_cols
        if removed_rows > 0 or removed_cols > 0:
            self.audit_log.append(f"Removed {removed_rows} completely empty rows and {removed_cols} empty columns.")

    def standardize_text(self):
        """Trim whitespace, capitalize strings, remove double spaces."""
        for col in self.df.select_dtypes(include=['object', 'string']).columns:
            self.df[col] = self.df[col].astype(str).str.strip()
            self.df[col] = self.df[col].replace({'nan': np.nan, 'None': np.nan, '': np.nan})

            # Title case for location & name columns
            col_lower = col.lower()
            if any(k in col_lower for k in ['name', 'city', 'state', 'country', 'category', 'status']):
                non_null = self.df[col].notna()
                self.df.loc[non_null, col] = self.df.loc[non_null, col].str.title()
                # Special fixes e.g. USA, UK uppercase
                self.df.loc[non_null, col] = self.df.loc[non_null, col].replace({
                    'Usa': 'USA', 'Uk': 'UK', 'Ny': 'NY', 'Ca': 'CA', 'Tx': 'TX', 'Il': 'IL', 'Pa': 'PA', 'Az': 'AZ'
                })

        self.audit_log.append("Standardized text fields: trimmed whitespace, normalized case formatting.")

    def convert_types_and_validate(self):
        """Clean and convert columns to proper types."""
        types = self.detect_column_types()

        for col, col_type in types.items():
            if col not in self.df.columns:
                continue

            if col_type in ["Currency", "Float", "Integer"]:
                # Clean currency symbols and commas
                clean_series = self.df[col].astype(str).str.replace(r'[\$,]', '', regex=True)
                self.df[col] = pd.to_numeric(clean_series, errors='coerce')

            elif col_type == "Date":
                self.df[col] = pd.to_datetime(self.df[col], errors='coerce', format='mixed')

            elif col_type == "Email":
                # Validate emails
                invalid_mask = self.df[col].notna() & ~self.df[col].astype(str).str.match(EMAIL_REGEX)
                self.stats["invalid_emails_count"] += int(invalid_mask.sum())
                # Replace invalid email with NaN or log
                self.df.loc[invalid_mask, col] = np.nan

            elif col_type == "Phone":
                invalid_mask = self.df[col].notna() & ~self.df[col].astype(str).str.match(PHONE_REGEX)
                self.stats["invalid_phones_count"] += int(invalid_mask.sum())

            # Specific rules for Age
            if col.lower() == 'age':
                self.df[col] = pd.to_numeric(self.df[col], errors='coerce')
                invalid_age = (self.df[col] < 0) | (self.df[col] > 120)
                self.stats["invalid_ages_count"] += int(invalid_age.sum())
                self.df.loc[invalid_age, col] = np.nan

            # Specific rules for non-negative financial values
            if any(k in col.lower() for k in ['sales', 'revenue', 'quantity', 'price']):
                numeric_series = pd.to_numeric(self.df[col], errors='coerce')
                negative_mask = numeric_series < 0
                self.stats["negative_values_count"] += int(negative_mask.sum())
                self.df.loc[negative_mask, col] = np.nan

        self.audit_log.append("Performed automated data type validation and invalid data detection.")

    def handle_duplicates(self, action="remove"):
        """Detect and remove duplicate rows."""
        dupes_count = int(self.df.duplicated().sum())
        self.stats["duplicates_before"] = dupes_count
        if action == "remove" and dupes_count > 0:
            self.df.drop_duplicates(inplace=True)
            self.stats["rows_removed"] += dupes_count
            self.audit_log.append(f"Removed {dupes_count} duplicate records.")

    def handle_missing_values(self, strategy="auto", custom_strategies=None):
        """Impute or handle missing values."""
        if custom_strategies is None:
            custom_strategies = {}

        numeric_cols = self.df.select_dtypes(include=[np.number]).columns
        categorical_cols = self.df.select_dtypes(include=['object', 'string', 'category']).columns

        for col in self.df.columns:
            if self.df[col].isna().sum() == 0:
                continue

            strat = custom_strategies.get(col, strategy)

            if strat == "mean" and col in numeric_cols:
                mean_val = self.df[col].mean()
                self.df[col] = self.df[col].fillna(mean_val)
            elif strat == "median" and col in numeric_cols:
                median_val = self.df[col].median()
                self.df[col] = self.df[col].fillna(median_val)
            elif strat == "mode" or (strat == "auto" and col in categorical_cols):
                mode_val = self.df[col].mode()
                fill_val = mode_val.iloc[0] if not mode_val.empty else "Unknown"
                self.df[col] = self.df[col].fillna(fill_val)
            elif strat == "auto" and col in numeric_cols:
                # Use median for skewed, mean for normal
                skew = self.df[col].skew()
                fill_val = self.df[col].median() if abs(skew) > 1.0 else self.df[col].mean()
                self.df[col] = self.df[col].fillna(fill_val)
            elif strat == "drop":
                self.df.dropna(subset=[col], inplace=True)

        self.audit_log.append(f"Handled missing values using strategy: {strategy}.")

    def detect_and_handle_outliers(self, method="iqr", threshold=1.5, action="cap"):
        """Detect outliers using IQR or Z-score and cap/remove them."""
        numeric_cols = self.df.select_dtypes(include=[np.number]).columns
        total_outliers = 0

        for col in numeric_cols:
            series = self.df[col].dropna()
            if len(series) < 5:
                continue

            outlier_mask = pd.Series(False, index=self.df.index)

            if method == "iqr":
                q1 = series.quantile(0.25)
                q3 = series.quantile(0.75)
                iqr = q3 - q1
                lower_bound = q1 - (threshold * iqr)
                upper_bound = q3 + (threshold * iqr)
                outlier_mask = (self.df[col] < lower_bound) | (self.df[col] > upper_bound)

                if action == "cap":
                    self.df[col] = np.clip(self.df[col], lower_bound, upper_bound)
                elif action == "remove":
                    self.df = self.df[~outlier_mask]

            elif method == "zscore":
                mean = series.mean()
                std = series.std()
                if std > 0:
                    z_scores = (self.df[col] - mean) / std
                    outlier_mask = z_scores.abs() > threshold
                    if action == "remove":
                        self.df = self.df[~outlier_mask]
                    elif action == "cap":
                        lower_bound = mean - (threshold * std)
                        upper_bound = mean + (threshold * std)
                        self.df[col] = np.clip(self.df[col], lower_bound, upper_bound)

            total_outliers += int(outlier_mask.sum())

        self.stats["outliers_detected"] = total_outliers
        self.audit_log.append(f"Detected {total_outliers} outliers using {method.upper()} method (Action: {action}).")

    def perform_feature_engineering(self):
        """Generate automated features: Date parts, Revenue Category, Age Group, Segment."""
        # 1. Date features
        date_cols = self.df.select_dtypes(include=['datetime64[ns]']).columns
        for dcol in date_cols:
            prefix = dcol.replace(' ', '_').lower()
            self.df[f'{prefix}_Year'] = self.df[dcol].dt.year
            self.df[f'{prefix}_Month'] = self.df[dcol].dt.month_name()
            self.df[f'{prefix}_Day'] = self.df[dcol].dt.day
            self.df[f'{prefix}_DayOfWeek'] = self.df[dcol].dt.day_name()

        # 2. Revenue / Sales Category
        rev_col = next((c for c in self.df.columns if c.lower() in ['revenue', 'sales']), None)
        if rev_col and pd.api.types.is_numeric_dtype(self.df[rev_col]):
            try:
                self.df['Revenue_Category'] = pd.qcut(
                    self.df[rev_col].fillna(0),
                    q=4,
                    labels=['Budget', 'Moderate', 'High', 'Enterprise'],
                    duplicates='drop'
                )
            except Exception:
                pass

        # 3. Age Group
        age_col = next((c for c in self.df.columns if c.lower() == 'age'), None)
        if age_col and pd.api.types.is_numeric_dtype(self.df[age_col]):
            bins = [0, 18, 25, 40, 60, 120]
            labels = ['Under 18', '18-25', '26-40', '41-60', '60+']
            self.df['Age_Group'] = pd.cut(self.df[age_col], bins=bins, labels=labels)

        # 4. Customer Segment heuristic
        if 'Revenue_Category' in self.df.columns and 'Age_Group' in self.df.columns:
            self.df['Customer_Segment'] = self.df['Revenue_Category'].astype(str) + " - " + self.df['Age_Group'].astype(str)

        self.audit_log.append("Performed feature engineering (Date breakdown, Revenue bins, Age groups, Customer segments).")

    def calculate_quality_metrics(self) -> dict:
        """Calculate data quality score and stats."""
        total_cells = self.original_rows * self.original_cols
        if total_cells == 0:
            return self.stats

        remaining_nulls = int(self.df.isna().sum().sum())
        clean_rows = len(self.df)

        completeness = (1 - (remaining_nulls / total_cells)) * 100
        validity = 100 - ((self.stats["invalid_emails_count"] + self.stats["invalid_phones_count"] + self.stats["invalid_ages_count"]) / max(1, self.original_rows) * 100)
        uniqueness = 100 - ((self.stats["duplicates_before"] / max(1, self.original_rows)) * 100)

        quality_score = max(0.0, min(100.0, (completeness * 0.4 + validity * 0.3 + uniqueness * 0.3)))

        self.stats.update({
            "final_rows": int(clean_rows),
            "final_cols": int(len(self.df.columns)),
            "missing_values_after": remaining_nulls,
            "quality_score": round(quality_score, 2),
            "cleaning_accuracy": round(min(100.0, 100.0 - (self.stats["rows_removed"] / max(1, self.original_rows) * 10)), 2)
        })
        return self.stats

    def clean_pipeline(self, options: dict = None) -> tuple[pd.DataFrame, dict, list]:
        """Execute complete automated data cleaning pipeline."""
        if options is None:
            options = {}

        self.remove_empty_rows_cols()
        self.standardize_text()
        self.convert_types_and_validate()
        self.handle_duplicates(action=options.get("duplicate_action", "remove"))
        self.handle_missing_values(
            strategy=options.get("missing_strategy", "auto"),
            custom_strategies=options.get("custom_strategies", {})
        )
        self.detect_and_handle_outliers(
            method=options.get("outlier_method", "iqr"),
            threshold=options.get("outlier_threshold", 1.5),
            action=options.get("outlier_action", "cap")
        )
        if options.get("feature_engineering", True):
            self.perform_feature_engineering()

        final_stats = self.calculate_quality_metrics()
        return self.df, final_stats, self.audit_log
