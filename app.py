from flask import Flask, request, jsonify, send_file, render_template
import pandas as pd
import os
import uuid

app = Flask(__name__)
UPLOAD_FOLDER = 'uploads'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

datasets = {}  # Store datasets in memory with id: {'name': filename, 'df': DataFrame}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/upload', methods=['POST'])
def upload():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    if file and file.filename.endswith('.csv'):
        try:
            df = pd.read_csv(file)
            id = str(uuid.uuid4())
            datasets[id] = {'name': file.filename, 'df': df}
            return jsonify({'id': id, 'name': file.filename})
        except Exception as e:
            return jsonify({'error': str(e)}), 400
    return jsonify({'error': 'Invalid file type'}), 400

@app.route('/datasets')
def get_datasets():
    return jsonify([{'id': k, 'name': v['name']} for k, v in datasets.items()])

@app.route('/preview/<id>')
def preview(id):
    if id not in datasets:
        return jsonify({'error': 'Dataset not found'}), 404
    df = datasets[id]['df']
    # Adaptive: detect column types
    dtypes = df.dtypes.to_dict()
    dtypes = {k: str(v) for k, v in dtypes.items()}
    data = df.head(10).to_dict(orient='records')
    return jsonify({'data': data, 'dtypes': dtypes, 'columns': list(df.columns)})

@app.route('/sort/<id>', methods=['POST'])
def sort(id):
    if id not in datasets:
        return jsonify({'error': 'Dataset not found'}), 404
    data = request.get_json()
    column = data.get('column')
    ascending = data.get('ascending', True)
    if column not in datasets[id]['df'].columns:
        return jsonify({'error': 'Column not found'}), 400
    df = datasets[id]['df'].copy()
    df = df.sort_values(by=column, ascending=ascending)
    datasets[id]['df'] = df  # Update the dataset
    data = df.to_dict(orient='records')
    return jsonify({'data': data})

@app.route('/verify/<id>')
def verify(id):
    if id not in datasets:
        return jsonify({'error': 'Dataset not found'}), 404
    df = datasets[id]['df']
    report = {}
    report['total_rows'] = len(df)
    report['duplicates'] = int(df.duplicated().sum())
    # Nulls per column
    nulls = df.isnull().sum()
    report['nulls'] = nulls.to_dict()
    # Inconsistent: columns with mixed types
    inconsistent = {}
    for col in df.columns:
        types = df[col].apply(type).value_counts()
        if len(types) > 1:
            inconsistent[col] = {str(k): int(v) for k, v in types.items()}  # Convert types to str for JSON
    report['inconsistent'] = inconsistent
    return jsonify(report)

@app.route('/download/<id>')
def download(id):
    if id not in datasets:
        return jsonify({'error': 'Dataset not found'}), 404
    df = datasets[id]['df']
    filename = f"sorted_{datasets[id]['name']}"
    path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    df.to_csv(path, index=False)
    return send_file(path, as_attachment=True, download_name=filename)

if __name__ == '__main__':
    app.run(debug=True)