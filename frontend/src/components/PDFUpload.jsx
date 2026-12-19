
import { useState } from "react";
import API from "../services/api";

function PDFUpload() {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [uploadData, setUploadData] = useState(null);

    const handleFileChange = (event) => {
        const selectedFile = event.target.files[0];

        setMessage("");
        setError("");
        setUploadData(null);

        if (!selectedFile) return;

        if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
            setError("Please select a PDF file.");
            setFile(null);
            return;
        }

        setFile(selectedFile);
    };

    const handleUpload = async () => {
        if (!file) {
            setError("Please select a PDF first.");
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        try {
            setLoading(true);
            setError("");
            setMessage("");

            const response = await API.post(
                "/upload-pdf",
                formData
            );

            setUploadData(response.data);
            setMessage("Document uploaded and processed successfully!");
            setFile(null);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Upload failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="upload-container">
            <div className="upload-icon">✧</div>

            <h3>Build your knowledge space</h3>

            <p>
                Upload a PDF document and let AI understand
                its contents.
            </p>

            <label className="file-select">
                <span>＋ Choose PDF</span>
                <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleFileChange}
                />
            </label>

            {file && (
                <div className="selected-file">
                    <span>📄 {file.name}</span>
                    <span>
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </span>
                </div>
            )}

            <button
                className="upload-button"
                onClick={handleUpload}
                disabled={!file || loading}
            >
                {loading ? "Processing document..." : "Upload & Process"}
            </button>

            {loading && (
                <p className="upload-status">
                    Extracting text, generating embeddings and storing vectors...
                </p>
            )}

            {message && (
                <div className="success-message">{message}</div>
            )}

            {error && (
                <div className="error-message">{error}</div>
            )}

            {uploadData && (
                <div className="upload-result">
                    <h4>Document Processed</h4>
                    <p>File: {uploadData.filename}</p>
                    <p>Characters: {uploadData.total_characters}</p>
                    <p>Chunks created: {uploadData.total_chunks}</p>
                    <p>Embeddings: {uploadData.total_embeddings}</p>
                    <p>Stored chunks: {uploadData.stored_chunks}</p>
                </div>
            )}
        </div>
    );
}

export default PDFUpload;
