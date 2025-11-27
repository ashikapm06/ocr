import React, { useState } from 'react';
import axios from 'axios';
import './SoilCardOCR.css';
import { FaCamera, FaUpload, FaCheckCircle } from 'react-icons/fa';

interface ExtractedData {
  nitrogen: number | null;
  phosphorus: number | null;
  potassium: number | null;
  ph: number | null;
  ec: number | null;
  oc: number | null;
}

interface OCRResult {
  success: boolean;
  rawText: string;
  extractedData: ExtractedData;
}

interface Props {
  onDataExtracted: (data: ExtractedData) => void;
}

const SoilCardOCR: React.FC<Props> = ({ onDataExtracted }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OCRResult | null>(null);
  const [error, setError] = useState('');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select an image first');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await axios.post<OCRResult>(
        'http://localhost:5000/ocr/soil-card',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      setResult(response.data);
      onDataExtracted(response.data.extractedData);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to process image');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ocr-container">
      <div className="ocr-header">
        <h2>
          <FaCamera /> ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಓಸಿಆರ್
        </h2>
        <p>Soil Health Card OCR - Upload your card to auto-extract data</p>
      </div>

      <div className="upload-section">
        <label htmlFor="file-upload" className="upload-label">
          <FaUpload className="upload-icon" />
          <span>Click to upload or drag & drop</span>
          <span className="file-types">PNG, JPG up to 10MB</span>
        </label>
        <input
          id="file-upload"
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
      </div>

      {preview && (
        <div className="preview-section">
          <img src={preview} alt="Preview" className="preview-image" />
          <button
            onClick={handleUpload}
            disabled={loading}
            className="process-btn"
          >
            {loading ? 'Processing...' : 'Extract Data'}
          </button>
        </div>
      )}

      {error && <div className="error-box">{error}</div>}

      {result && result.success && (
        <div className="result-section">
          <h3>
            <FaCheckCircle /> Extracted Data
          </h3>
          <div className="extracted-grid">
            <div className="data-item">
              <label>Nitrogen (N)</label>
              <span className="data-value">
                {result.extractedData.nitrogen || 'Not found'}
              </span>
            </div>
            <div className="data-item">
              <label>Phosphorus (P)</label>
              <span className="data-value">
                {result.extractedData.phosphorus || 'Not found'}
              </span>
            </div>
            <div className="data-item">
              <label>Potassium (K)</label>
              <span className="data-value">
                {result.extractedData.potassium || 'Not found'}
              </span>
            </div>
            <div className="data-item">
              <label>pH</label>
              <span className="data-value">
                {result.extractedData.ph || 'Not found'}
              </span>
            </div>
            <div className="data-item">
              <label>EC</label>
              <span className="data-value">
                {result.extractedData.ec || 'Not found'}
              </span>
            </div>
            <div className="data-item">
              <label>OC</label>
              <span className="data-value">
                {result.extractedData.oc || 'Not found'}
              </span>
            </div>
          </div>

          <div className="raw-text-section">
            <details>
              <summary>View Raw OCR Text</summary>
              <pre>{result.rawText}</pre>
            </details>
          </div>
        </div>
      )}
    </div>
  );
};

export default SoilCardOCR;
