// app.js - Frontend JavaScript for MAHORAGA

let currentDatasetId = null;
let datasets = [];

// Load datasets on page load
document.addEventListener('DOMContentLoaded', loadDatasets);

// Upload form submit
document.getElementById('uploadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const files = document.getElementById('fileInput').files;
    const status = document.getElementById('uploadStatus');
    status.innerHTML = '';

    for (let file of files) {
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('/upload', {
                method: 'POST',
                body: formData
            });
            const result = await response.json();
            if (response.ok) {
                status.innerHTML += `<div class="alert alert-success">Uploaded: ${result.name}</div>`;
                loadDatasets();
            } else {
                status.innerHTML += `<div class="alert alert-danger">Error: ${result.error}</div>`;
            }
        } catch (error) {
            status.innerHTML += `<div class="alert alert-danger">Error uploading ${file.name}</div>`;
        }
    }
});

// Load and display datasets
async function loadDatasets() {
    try {
        const response = await fetch('/datasets');
        datasets = await response.json();
        const list = document.getElementById('datasetsList');
        list.innerHTML = '';
        datasets.forEach(ds => {
            const li = document.createElement('li');
            li.className = 'list-group-item d-flex justify-content-between align-items-center';
            li.innerHTML = `
                ${ds.name}
                <div>
                    <button class="btn btn-sm btn-outline-primary me-2" onclick="previewDataset('${ds.id}')">Preview</button>
                    <button class="btn btn-sm btn-outline-success me-2" onclick="sortDataset('${ds.id}')">Sort</button>
                    <button class="btn btn-sm btn-outline-warning me-2" onclick="verifyDataset('${ds.id}')">Verify</button>
                    <button class="btn btn-sm btn-outline-info" onclick="downloadDataset('${ds.id}')">Download</button>
                </div>
            `;
            list.appendChild(li);
        });
    } catch (error) {
        console.error('Error loading datasets:', error);
    }
}

// Preview dataset
async function previewDataset(id) {
    currentDatasetId = id;
    try {
        const response = await fetch(`/preview/${id}`);
        const data = await response.json();
        const content = document.getElementById('previewContent');
        if (response.ok) {
            let html = '<h6>Column Types:</h6><ul>';
            for (let col in data.dtypes) {
                html += `<li>${col}: ${data.dtypes[col]}</li>`;
            }
            html += '</ul><h6>Preview (first 10 rows):</h6>';
            html += '<table class="table table-striped"><thead><tr>';
            data.columns.forEach(col => {
                html += `<th>${col}</th>`;
            });
            html += '</tr></thead><tbody>';
            data.data.forEach(row => {
                html += '<tr>';
                data.columns.forEach(col => {
                    html += `<td>${row[col] || ''}</td>`;
                });
                html += '</tr>';
            });
            html += '</tbody></table>';
            content.innerHTML = html;
        } else {
            content.innerHTML = `<div class="alert alert-danger">${data.error}</div>`;
        }
    } catch (error) {
        console.error('Error previewing dataset:', error);
    }
}

// Sort dataset
function sortDataset(id) {
    currentDatasetId = id;
    document.getElementById('sortControls').style.display = 'block';
    // Populate columns
    fetch(`/preview/${id}`)
        .then(res => res.json())
        .then(data => {
            const select = document.getElementById('sortColumn');
            select.innerHTML = '';
            data.columns.forEach(col => {
                const option = document.createElement('option');
                option.value = col;
                option.textContent = col;
                select.appendChild(option);
            });
        });
}

document.getElementById('sortBtn').addEventListener('click', async () => {
    const column = document.getElementById('sortColumn').value;
    const ascending = document.querySelector('input[name="sortOrder"]:checked').value === 'true';
    try {
        const response = await fetch(`/sort/${currentDatasetId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ column, ascending })
        });
        const data = await response.json();
        if (response.ok) {
            // Update preview with sorted data
            previewDataset(currentDatasetId);
        } else {
            alert(data.error);
        }
    } catch (error) {
        console.error('Error sorting:', error);
    }
});

// Verify dataset
async function verifyDataset(id) {
    currentDatasetId = id;
    try {
        const response = await fetch(`/verify/${id}`);
        const report = await response.json();
        const content = document.getElementById('verifyContent');
        if (response.ok) {
            let html = `<h6>Verification Report:</h6>
                        <p>Total Rows: ${report.total_rows}</p>
                        <p>Duplicates: ${report.duplicates}</p>
                        <h6>Null Values per Column:</h6><ul>`;
            for (let col in report.nulls) {
                html += `<li>${col}: ${report.nulls[col]}</li>`;
            }
            html += '</ul>';
            if (Object.keys(report.inconsistent).length > 0) {
                html += '<h6>Inconsistent Types:</h6><ul>';
                for (let col in report.inconsistent) {
                    html += `<li>${col}: ${JSON.stringify(report.inconsistent[col])}</li>`;
                }
                html += '</ul>';
            }
            content.innerHTML = html;
            // Chart for nulls
            const ctx = document.getElementById('nullsChart').getContext('2d');
            const labels = Object.keys(report.nulls);
            const values = Object.values(report.nulls);
            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Null Values',
                        data: values,
                        backgroundColor: 'rgba(255, 99, 132, 0.2)',
                        borderColor: 'rgba(255, 99, 132, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    scales: {
                        y: { beginAtZero: true }
                    }
                }
            });
        } else {
            content.innerHTML = `<div class="alert alert-danger">${report.error}</div>`;
        }
    } catch (error) {
        console.error('Error verifying:', error);
    }
}

// Download dataset
function downloadDataset(id) {
    window.open(`/download/${id}`, '_blank');
}