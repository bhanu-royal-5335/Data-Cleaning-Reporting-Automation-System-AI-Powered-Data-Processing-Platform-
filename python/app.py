import os
import json
import pandas as pd
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from clean_data import DataCleaner
from generate_report import ReportGenerator
from visualization import DataVisualizer

app = Flask(__name__)
CORS(app)

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "Python AI Data Service", "version": "1.0.0"})

@app.route('/analyze', methods=['POST'])
def analyze_dataset():
    """Analyze raw dataset before cleaning."""
    try:
        data = request.json
        file_path = data.get('file_path')

        if not file_path or not os.path.exists(file_path):
            return jsonify({"error": f"File not found: {file_path}"}), 400

        if file_path.endswith('.csv'):
            df = pd.read_csv(file_path)
        else:
            df = pd.read_excel(file_path)

        cleaner = DataCleaner(df)
        types = cleaner.detect_column_types()

        visualizer = DataVisualizer(df)
        analytics = visualizer.get_dashboard_analytics()

        reporter = ReportGenerator(df, df, cleaner.stats, [])
        suggestions = reporter.generate_ai_suggestions()

        return jsonify({
            "rows": len(df),
            "columns": len(df.columns),
            "column_types": types,
            "missing_values": int(df.isna().sum().sum()),
            "duplicates": int(df.duplicated().sum()),
            "analytics": analytics,
            "ai_suggestions": suggestions
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/clean', methods=['POST'])
def clean_dataset():
    """Clean raw dataset according to options and save cleaned files."""
    try:
        data = request.json
        file_path = data.get('file_path')
        output_dir = data.get('output_dir', os.path.dirname(file_path))
        options = data.get('options', {})

        if not file_path or not os.path.exists(file_path):
            return jsonify({"error": f"File not found: {file_path}"}), 400

        if file_path.endswith('.csv'):
            df = pd.read_csv(file_path)
        else:
            df = pd.read_excel(file_path)

        cleaner = DataCleaner(df)
        clean_df, stats, audit_log = cleaner.clean_pipeline(options)

        base_name = os.path.splitext(os.path.basename(file_path))[0]
        cleaned_csv_name = f"{base_name}_cleaned.csv"
        cleaned_excel_name = f"{base_name}_cleaned.xlsx"

        cleaned_csv_path = os.path.join(output_dir, cleaned_csv_name)
        cleaned_excel_path = os.path.join(output_dir, cleaned_excel_name)

        clean_df.to_csv(cleaned_csv_path, index=False)

        reporter = ReportGenerator(df, clean_df, stats, audit_log)
        reporter.export_excel(cleaned_excel_path)

        visualizer = DataVisualizer(clean_df)
        analytics = visualizer.get_dashboard_analytics()
        suggestions = reporter.generate_ai_suggestions()

        return jsonify({
            "success": True,
            "cleaned_csv_path": cleaned_csv_path,
            "cleaned_excel_path": cleaned_excel_path,
            "cleaned_csv_name": cleaned_csv_name,
            "cleaned_excel_name": cleaned_excel_name,
            "stats": stats,
            "audit_log": audit_log,
            "analytics": analytics,
            "ai_suggestions": suggestions,
            "preview_data": clean_df.head(20).to_dict(orient='records')
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/report', methods=['POST'])
def generate_report():
    """Generate and export PDF, HTML, or Excel reports."""
    try:
        data = request.json
        raw_path = data.get('raw_file_path')
        clean_path = data.get('clean_file_path')
        report_type = data.get('type', 'pdf') # pdf, html, excel
        output_path = data.get('output_path')
        stats = data.get('stats', {})
        audit_log = data.get('audit_log', [])

        raw_df = pd.read_csv(raw_path) if raw_path.endswith('.csv') else pd.read_excel(raw_path)
        clean_df = pd.read_csv(clean_path) if clean_path.endswith('.csv') else pd.read_excel(clean_path)

        reporter = ReportGenerator(raw_df, clean_df, stats, audit_log)

        if report_type == 'pdf':
            reporter.export_pdf(output_path)
        elif report_type == 'html':
            reporter.export_html(output_path)
        elif report_type == 'excel':
            reporter.export_excel(output_path)

        return jsonify({"success": True, "output_path": output_path, "type": report_type})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    print(f"Starting Python AI Data Service on port {port}...")
    app.run(host='0.0.0.0', port=port, debug=True)
