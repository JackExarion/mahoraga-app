# MAHORAGA - Adaptive Framework for Multi-Dataset Sorting and Verification

A full-stack web application for thesis project demonstrating adaptive dataset sorting and verification capabilities.

## Features

- **Dataset Upload**: Upload multiple CSV files
- **Data Preview**: View table preview with column type detection
- **Sorting System**: Sort datasets by columns (ascending/descending)
- **Verification System**: Detect duplicates, null values, and inconsistent data types
- **Adaptive Framework**: Automatically detects column types (numeric vs text)
- **Download**: Export sorted/cleaned datasets
- **Visualization**: Simple charts for data insights

## Tech Stack

- **Backend**: Python Flask
- **Frontend**: HTML, CSS (Bootstrap), JavaScript
- **Data Processing**: Pandas
- **Charts**: Chart.js

## File Structure

```
mahoraga-app/
├── app.py                 # Flask backend application
├── requirements.txt       # Python dependencies
├── templates/
│   └── index.html         # Main HTML template
├── static/
│   ├── css/               # Custom CSS (if needed)
│   └── js/
│       └── app.js         # Frontend JavaScript
└── uploads/               # Temporary file storage
```

## Installation & Setup

1. **Clone or download the project files**

2. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application**:
   ```bash
   python app.py
   ```

4. **Open your browser** and navigate to `http://localhost:5000`

## Usage

1. **Upload Datasets**: Click "Choose Files" to select one or more CSV files, then click "Upload Datasets"
2. **Preview Data**: Click "Preview" on any uploaded dataset to view the first 10 rows and column types
3. **Sort Data**: Click "Sort" to select a column and order, then apply sorting
4. **Verify Data**: Click "Verify" to check for duplicates, null values, and type inconsistencies
5. **Download**: Click "Download" to export the sorted dataset as CSV

## Code Explanation

### Backend (app.py)
- **Flask App**: Handles HTTP requests and responses
- **Dataset Storage**: Uses in-memory dictionary to store DataFrames
- **API Endpoints**:
  - `/upload`: POST - Upload CSV files
  - `/datasets`: GET - List uploaded datasets
  - `/preview/<id>`: GET - Get preview data and types
  - `/sort/<id>`: POST - Sort dataset by column
  - `/verify/<id>`: GET - Generate verification report
  - `/download/<id>`: GET - Download sorted CSV

### Frontend (index.html + app.js)
- **HTML**: Bootstrap-based layout with sections for each feature
- **JavaScript**: Handles user interactions, API calls, and dynamic content updates
- **Charts**: Chart.js integration for visualizing null value counts

## Adaptive Framework Logic

The system automatically adapts based on dataset structure:
- **Column Type Detection**: Uses pandas dtypes to identify numeric, text, date columns
- **Sorting Behavior**: Pandas handles sorting appropriately for different data types
- **Verification Rules**: Checks for data quality issues regardless of column types

## Notes

- Datasets are stored in memory (temporary)
- For production use, consider adding database persistence
- Supports CSV files only
- Verification includes basic checks; can be extended for more complex rules

## Future Enhancements

- User authentication
- Database integration
- More advanced verification rules
- Batch processing for large datasets
- Export to multiple formats