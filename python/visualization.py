import pandas as pd
import numpy as np

class DataVisualizer:
    def __init__(self, df: pd.DataFrame):
        self.df = df

    def get_dashboard_analytics(self) -> dict:
        """Compute comprehensive dashboard analytics for React charts."""
        # 1. Missing Values Bar Chart Data
        missing_by_col = self.df.isna().sum()
        missing_chart = [
            {"column": col, "missing_count": int(count), "missing_pct": round(float(count / max(1, len(self.df))) * 100, 2)}
            for col, count in missing_by_col.items() if count >= 0
        ]

        # 2. Column Distribution Pie Chart Data (Category breakdown)
        category_cols = self.df.select_dtypes(include=['object', 'string', 'category']).columns
        pie_charts = {}
        for col in category_cols[:3]: # Take top 3 categorical columns
            val_counts = self.df[col].value_counts().head(6).to_dict()
            pie_charts[col] = [{"name": str(k), "value": int(v)} for k, v in val_counts.items()]

        # 3. Numerical Data Histograms
        numeric_cols = self.df.select_dtypes(include=[np.number]).columns
        histograms = {}
        for col in numeric_cols[:4]:
            series = self.df[col].dropna()
            if len(series) > 0:
                counts, bin_edges = np.histogram(series, bins=8)
                histograms[col] = [
                    {"bin": f"{bin_edges[i]:.1f}-{bin_edges[i+1]:.1f}", "count": int(counts[i])}
                    for i in range(len(counts))
                ]

        # 4. Box Plot Metrics
        box_plots = {}
        for col in numeric_cols[:4]:
            series = self.df[col].dropna()
            if len(series) >= 5:
                q1 = float(series.quantile(0.25))
                median = float(series.median())
                q3 = float(series.quantile(0.75))
                iqr = q3 - q1
                min_val = float(max(series.min(), q1 - 1.5 * iqr))
                max_val = float(min(series.max(), q3 + 1.5 * iqr))
                outliers = series[(series < min_val) | (series > max_val)].tolist()
                box_plots[col] = {
                    "min": min_val,
                    "q1": q1,
                    "median": median,
                    "q3": q3,
                    "max": max_val,
                    "outlier_count": len(outliers),
                    "outliers": [float(x) for x in outliers[:10]]
                }

        # 5. Correlation Matrix
        corr_matrix = {}
        if len(numeric_cols) >= 2:
            corr_df = self.df[numeric_cols].corr().fillna(0).round(2)
            corr_matrix = {
                "columns": list(corr_df.columns),
                "values": corr_df.values.tolist()
            }

        # 6. Scatter Plot Data (First 2 numeric cols or Sales vs Profit)
        scatter_data = []
        if len(numeric_cols) >= 2:
            col1, col2 = numeric_cols[0], numeric_cols[1]
            sample_subset = self.df[[col1, col2]].dropna().head(100)
            scatter_data = [
                {"x": float(row[col1]), "y": float(row[col2]), "id": idx}
                for idx, row in sample_subset.iterrows()
            ]

        # 7. Summary Stats
        col_stats = []
        for col in self.df.columns:
            series = self.df[col]
            dt = str(series.dtype)
            null_cnt = int(series.isna().sum())
            unique_cnt = int(series.nunique())

            stat_obj = {
                "column": col,
                "data_type": dt,
                "null_count": null_cnt,
                "unique_count": unique_cnt,
                "sample_values": series.dropna().astype(str).head(3).tolist()
            }
            if pd.api.types.is_numeric_dtype(series):
                stat_obj.update({
                    "mean": float(series.mean()) if not series.empty else 0,
                    "std": float(series.std()) if not series.empty else 0,
                    "min": float(series.min()) if not series.empty else 0,
                    "max": float(series.max()) if not series.empty else 0
                })
            col_stats.append(stat_obj)

        return {
            "missing_chart": missing_chart,
            "pie_charts": pie_charts,
            "histograms": histograms,
            "box_plots": box_plots,
            "correlation_matrix": corr_matrix,
            "scatter_data": scatter_data,
            "column_stats": col_stats
        }
