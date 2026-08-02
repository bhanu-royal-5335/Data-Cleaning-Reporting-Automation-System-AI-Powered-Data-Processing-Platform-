import io
import os
import pandas as pd
import numpy as np
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

class ReportGenerator:
    def __init__(self, raw_df: pd.DataFrame, clean_df: pd.DataFrame, stats: dict, audit_log: list):
        self.raw_df = raw_df
        self.clean_df = clean_df
        self.stats = stats
        self.audit_log = audit_log

    def generate_ai_suggestions(self) -> list:
        """Rule-based AI engine suggesting optimal data quality improvements."""
        suggestions = []

        # Null value suggestions
        null_counts = self.raw_df.isna().sum()
        for col, count in null_counts.items():
            if count == 0:
                continue
            pct = (count / len(self.raw_df)) * 100
            if pct > 40.0:
                suggestions.append({
                    "col": col,
                    "type": "High Missingness Warning",
                    "recommendation": f"Column '{col}' has {pct:.1f}% missing values. Consider dropping this column to improve model stability.",
                    "action": "drop_col",
                    "severity": "high"
                })
            elif pd.api.types.is_numeric_dtype(self.raw_df[col]):
                skew = abs(self.raw_df[col].dropna().skew()) if len(self.raw_df[col].dropna()) > 2 else 0
                strat = "median" if skew > 1.0 else "mean"
                suggestions.append({
                    "col": col,
                    "type": "Missing Value Strategy",
                    "recommendation": f"Column '{col}' has {count} missing values with skewness {skew:.2f}. Recommend using {strat.upper()} imputation.",
                    "action": f"impute_{strat}",
                    "severity": "medium"
                })
            else:
                suggestions.append({
                    "col": col,
                    "type": "Categorical Imputation",
                    "recommendation": f"Column '{col}' has {count} nulls. Recommend filling with MODE or constant label 'Unknown'.",
                    "action": "impute_mode",
                    "severity": "low"
                })

        # Duplicate row suggestions
        dupe_count = int(self.raw_df.duplicated().sum())
        if dupe_count > 0:
            suggestions.append({
                "col": "Dataset",
                "type": "Duplicate Removal",
                "recommendation": f"Detected {dupe_count} exact duplicate rows ({dupe_count/len(self.raw_df)*100:.1f}%). Recommend automatic removal.",
                "action": "remove_duplicates",
                "severity": "high"
            })

        # Outlier suggestions
        num_cols = self.raw_df.select_dtypes(include=[np.number]).columns
        for col in num_cols:
            series = self.raw_df[col].dropna()
            if len(series) < 5:
                continue
            q1 = series.quantile(0.25)
            q3 = series.quantile(0.75)
            iqr = q3 - q1
            outliers = ((series < (q1 - 1.5 * iqr)) | (series > (q3 + 1.5 * iqr))).sum()
            if outliers > 0:
                suggestions.append({
                    "col": col,
                    "type": "Outlier Detection",
                    "recommendation": f"Column '{col}' contains {outliers} numerical outliers using IQR method. Recommend capping at 1.5x IQR boundaries.",
                    "action": "cap_outliers",
                    "severity": "medium"
                })

        # Feature engineering recommendation
        date_cols = self.raw_df.select_dtypes(include=['datetime64[ns]']).columns
        if len(date_cols) > 0:
            suggestions.append({
                "col": ", ".join(date_cols),
                "type": "Feature Engineering",
                "recommendation": "Date fields detected. Automatically extract Year, Month, Day, and DayOfWeek to enhance dataset predictive features.",
                "action": "extract_dates",
                "severity": "low"
            })

        return suggestions

    def export_excel(self, file_path: str):
        """Export clean dataset and summary report to Excel with multiple sheets."""
        with pd.ExcelWriter(file_path, engine='openpyxl') as writer:
            # Sheet 1: Clean Dataset
            self.clean_df.to_excel(writer, sheet_name='Clean Data', index=False)

            # Sheet 2: Summary & Metrics
            summary_data = [
                ["Metric", "Value"],
                ["Initial Rows", self.stats.get("initial_rows")],
                ["Final Rows", self.stats.get("final_rows")],
                ["Initial Columns", self.stats.get("initial_cols")],
                ["Final Columns", self.stats.get("final_cols")],
                ["Data Quality Score", f"{self.stats.get('quality_score')}%"],
                ["Missing Values (Before)", self.stats.get("missing_values_before")],
                ["Missing Values (After)", self.stats.get("missing_values_after")],
                ["Duplicates Removed", self.stats.get("duplicates_before")],
                ["Outliers Handled", self.stats.get("outliers_detected")],
                ["Cleaning Accuracy", f"{self.stats.get('cleaning_accuracy')}%"]
            ]
            summary_df = pd.DataFrame(summary_data[1:], columns=summary_data[0])
            summary_df.to_excel(writer, sheet_name='Cleaning Summary', index=False)

            # Sheet 3: Audit Log
            audit_df = pd.DataFrame(self.audit_log, columns=["Audit Step & Action Taken"])
            audit_df.to_excel(writer, sheet_name='Audit Logs', index=False)

    def export_pdf(self, file_path: str):
        """Export formal PDF executive data quality & cleaning report."""
        doc = SimpleDocTemplate(file_path, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
        styles = getSampleStyleSheet()
        story = []

        title_style = ParagraphStyle(
            'TitleStyle',
            parent=styles['Heading1'],
            fontSize=22,
            textColor=colors.HexColor('#1E3A8A'),
            spaceAfter=12
        )
        heading_style = ParagraphStyle(
            'HeadingStyle',
            parent=styles['Heading2'],
            fontSize=14,
            textColor=colors.HexColor('#2563EB'),
            spaceBefore=14,
            spaceAfter=8
        )
        normal_style = styles['Normal']

        # Header
        story.append(Paragraph("AI-Powered Data Cleaning & Audit Report", title_style))
        story.append(Paragraph("Automated Data Processing & Quality Assurance System", normal_style))
        story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#2563EB'), spaceBefore=8, spaceAfter=14))

        # KPI Summary Table
        story.append(Paragraph("Executive Summary & Quality Score", heading_style))
        data_kpi = [
            ["Metric Name", "Value", "Metric Name", "Value"],
            ["Initial Rows", str(self.stats.get("initial_rows", 0)), "Final Clean Rows", str(self.stats.get("final_rows", 0))],
            ["Initial Columns", str(self.stats.get("initial_cols", 0)), "Final Clean Columns", str(self.stats.get("final_cols", 0))],
            ["Missing Values Before", str(self.stats.get("missing_values_before", 0)), "Missing Values After", str(self.stats.get("missing_values_after", 0))],
            ["Duplicates Removed", str(self.stats.get("duplicates_before", 0)), "Outliers Detected/Capped", str(self.stats.get("outliers_detected", 0))],
            ["Data Quality Score", f"{self.stats.get('quality_score', 100)}%", "Cleaning Accuracy", f"{self.stats.get('cleaning_accuracy', 100)}%"]
        ]
        t = Table(data_kpi, colWidths=[130, 120, 130, 120])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#EFF6FF')),
            ('TEXTCOLOR', (0,0), (-1,0), colors.HexColor('#1E3A8A')),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('PADDING', (0,0), (-1,-1), 6),
        ]))
        story.append(t)
        story.append(Spacer(1, 14))

        # AI Recommendations
        story.append(Paragraph("AI Recommendations & Insights", heading_style))
        suggestions = self.generate_ai_suggestions()
        if suggestions:
            sugg_data = [["Column / Area", "Recommendation", "Severity"]]
            for s in suggestions[:8]:
                sugg_data.append([s["col"], s["recommendation"], s["severity"].upper()])
            st = Table(sugg_data, colWidths=[110, 310, 80])
            st.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#F1F5F9')),
                ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
                ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
                ('PADDING', (0,0), (-1,-1), 5),
            ]))
            story.append(st)
        else:
            story.append(Paragraph("No major quality issues detected. Dataset passed AI quality checks.", normal_style))

        story.append(Spacer(1, 14))

        # Audit Logs
        story.append(Paragraph("Processing Audit Log", heading_style))
        for log in self.audit_log:
            story.append(Paragraph(f"• {log}", normal_style))

        doc.build(story)

    def export_html(self, file_path: str):
        """Export clean HTML summary report."""
        suggestions = self.generate_ai_suggestions()
        sugg_html = "".join([f"<li><strong>[{s['severity'].upper()}] {s['col']}:</strong> {s['recommendation']}</li>" for s in suggestions])
        log_html = "".join([f"<li>{log}</li>" for log in self.audit_log])

        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8"/>
            <title>Data Quality & Cleaning Report</title>
            <style>
                body {{ font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; color: #1e293b; padding: 30px; margin: 0; }}
                .container {{ max-width: 900px; margin: 0 auto; background: #ffffff; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }}
                h1 {{ color: #1e3a8a; border-bottom: 2px solid #2563eb; padding-bottom: 10px; }}
                h2 {{ color: #2563eb; margin-top: 25px; }}
                .stats-grid {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 25px; }}
                .stat-card {{ background: #eff6ff; padding: 15px; border-radius: 8px; border: 1px solid #bfdbfe; }}
                .stat-card .val {{ font-size: 24px; font-weight: bold; color: #1e40af; }}
                .stat-card .lbl {{ font-size: 13px; color: #64748b; margin-top: 4px; }}
                ul {{ background: #f1f5f9; padding: 20px 30px; border-radius: 8px; line-height: 1.6; }}
            </style>
        </head>
        <body>
            <div class="container">
                <h1>AI-Powered Data Quality & Audit Report</h1>
                <p>Automated analysis and dataset cleaning audit report.</p>

                <h2>Executive KPI Metrics</h2>
                <div class="stats-grid">
                    <div class="stat-card"><div class="val">{self.stats.get('quality_score')}%</div><div class="lbl">Quality Score</div></div>
                    <div class="stat-card"><div class="val">{self.stats.get('final_rows')}</div><div class="lbl">Final Clean Rows</div></div>
                    <div class="stat-card"><div class="val">{self.stats.get('missing_values_before')} → {self.stats.get('missing_values_after')}</div><div class="lbl">Missing Values Fixed</div></div>
                    <div class="stat-card"><div class="val">{self.stats.get('duplicates_before')}</div><div class="lbl">Duplicates Removed</div></div>
                    <div class="stat-card"><div class="val">{self.stats.get('outliers_detected')}</div><div class="lbl">Outliers Capped</div></div>
                    <div class="stat-card"><div class="val">{self.stats.get('cleaning_accuracy')}%</div><div class="lbl">Accuracy Rating</div></div>
                </div>

                <h2>AI Recommendations</h2>
                <ul>{sugg_html if suggestions else "<li>No high-priority issues detected.</li>"}</ul>

                <h2>Audit Log & Steps Executed</h2>
                <ul>{log_html}</ul>
            </div>
        </body>
        </html>
        """
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(html_content)
