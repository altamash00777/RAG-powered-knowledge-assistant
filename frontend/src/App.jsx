
import { useRef, useState } from "react";
import API from "./services/api";
import "./App.css";

const icons = {
    Home: "⌂",
    Documents: "▤",
    "AI Chat": "✧"
};

function App() {
    const [tab, setTab] = useState("Home");
    const [file, setFile] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [messages, setMessages] = useState([]);
    const [question, setQuestion] = useState("");
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState("");
    const fileRef = useRef(null);

    const handleUpload = async () => {
        if (!file) {
            setStatus("Please select a PDF first.");
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        try {
            setUploading(true);
            setStatus("");

            const response = await API.post("/upload-pdf", formData);

            setDocuments(prev => [
                {
                    name: response.data.filename,
                    chunks: response.data.total_chunks,
                    characters: response.data.total_characters
                },
                ...prev
            ]);

            setStatus("Document uploaded and processed successfully!");
            setFile(null);
            if (fileRef.current) fileRef.current.value = "";
        } catch (error) {
            setStatus(
                error.response?.data?.detail || "Upload failed. Please try again."
            );
        } finally {
            setUploading(false);
        }
    };

    const handleChat = async (e) => {
        e.preventDefault();

        if (!question.trim() || loading) return;

        const userQuestion = question.trim();

        setMessages(prev => [
            ...prev,
            { role: "user", content: userQuestion }
        ]);

        setQuestion("");
        setLoading(true);
        setTab("AI Chat");

        try {
            const response = await API.post("/chat", {
                question: userQuestion
            });

            setMessages(prev => [
                ...prev,
                {
                    role: "assistant",
                    content: response.data.answer,
                    sources: response.data.sources || []
                }
            ]);
        } catch (error) {
            setMessages(prev => [
                ...prev,
                {
                    role: "assistant",
                    content:
                        error.response?.data?.detail ||
                        "Something went wrong. Please try again.",
                    sources: []
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app">
            <div className="background-effects">
                <div className="orb orb-1" />
                <div className="orb orb-2" />
                <div className="orb orb-3" />

                {Array.from({ length: 22 }).map((_, i) => (
                    <span
                        className="particle"
                        key={i}
                        style={{
                            left: `${(i * 37) % 100}%`,
                            animationDelay: `${(i % 8) * -1.5}s`,
                            animationDuration: `${12 + (i % 8)}s`
                        }}
                    />
                ))}
            </div>

            <aside className="sidebar glass">
                <div className="brand">
                    <div className="brand-icon">✧</div>
                    <div>
                        <h2>Knowly</h2>
                        <span>AI KNOWLEDGE SPACE</span>
                    </div>
                </div>

                <div className="nav-label">WORKSPACE</div>

                <nav>
                    {["Home", "Documents", "AI Chat"].map(item => (
                        <button
                            key={item}
                            className={tab === item ? "nav-item active" : "nav-item"}
                            onClick={() => setTab(item)}
                        >
                            <span className="nav-icon">{icons[item]}</span>
                            {item}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <div className="status-dot" />
                    <div>
                        <strong>AI Engine Online</strong>
                        <span>Ready to assist</span>
                    </div>
                </div>
            </aside>

            <main className="main-content">
                <header className="topbar glass">
                    <div>
                        <span className="breadcrumb">WORKSPACE / {tab.toUpperCase()}</span>
                        <h3>{tab === "AI Chat" ? "Your AI Assistant" : tab}</h3>
                    </div>

                    <div className="topbar-right">
                        <span className="online-indicator" />
                        <span>System Online</span>
                        <div className="avatar">A</div>
                    </div>
                </header>

                {tab === "Home" && (
                    <section className="page">
                        <div className="hero glass">
                            <div className="hero-content">
                                <span className="eyebrow">
                                    <span className="sparkle">✦</span> YOUR PERSONAL AI KNOWLEDGE HUB
                                </span>

                                <h1>
                                    Knowledge meets
                                    <span className="gradient-text"> intelligence.</span>
                                </h1>

                                <p>
                                    Upload your documents, ask questions, and discover
                                    information with your AI-powered knowledge assistant.
                                </p>

                                <button
                                    className="primary-btn"
                                    onClick={() => setTab("Documents")}
                                >
                                    Explore documents <span>↗</span>
                                </button>
                            </div>

                            <div className="hero-visual">
                                <div className="visual-ring ring-one" />
                                <div className="visual-ring ring-two" />
                                <div className="visual-core">✧</div>
                                <span className="visual-tag tag-one">AI</span>
                                <span className="visual-tag tag-two">RAG</span>
                                <span className="visual-tag tag-three">✦</span>
                            </div>
                        </div>

                        <div className="section-heading">
                            <div>
                                <span className="eyebrow">OVERVIEW</span>
                                <h2>Your workspace</h2>
                            </div>
                        </div>

                        <div className="stats-grid">
                            <div className="stat-card glass">
                                <span className="stat-icon blue">▤</span>
                                <span className="stat-label">Documents</span>
                                <h2>{documents.length}</h2>
                                <span className="stat-note">Uploaded this session</span>
                            </div>

                            <div className="stat-card glass">
                                <span className="stat-icon pink">✧</span>
                                <span className="stat-label">Questions</span>
                                <h2>{messages.filter(m => m.role === "user").length}</h2>
                                <span className="stat-note">Questions asked</span>
                            </div>

                            <div className="stat-card glass">
                                <span className="stat-icon violet">◈</span>
                                <span className="stat-label">AI Status</span>
                                <h2 className="active-text">Active</h2>
                                <span className="stat-note">Knowledge engine ready</span>
                            </div>
                        </div>

                        <div className="section-heading">
                            <div>
                                <span className="eyebrow">GET STARTED</span>
                                <h2>Upload knowledge</h2>
                            </div>
                        </div>

                        <div className="upload-card glass">
                            <div className="upload-icon">⇧</div>
                            <h3>Bring your knowledge to life</h3>
                            <p>Upload a PDF document to start asking questions.</p>

                            <label className="file-picker">
                                <input
                                    ref={fileRef}
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    onChange={e => {
                                        setFile(e.target.files[0]);
                                        setStatus("");
                                    }}
                                />
                                <span>Choose PDF</span>
                            </label>

                            {file && <p className="selected-file">📄 {file.name}</p>}

                            <button
                                className="primary-btn upload-action"
                                onClick={handleUpload}
                                disabled={uploading || !file}
                            >
                                {uploading ? "Processing..." : "Upload document"}
                            </button>

                            {status && <p className="status-message">{status}</p>}

                            <span className="file-hint">PDF FILES ONLY</span>
                        </div>

                        {documents.length > 0 && (
                            <div className="section-heading">
                                <div>
                                    <span className="eyebrow">RECENT ACTIVITY</span>
                                    <h2>Recent documents</h2>
                                </div>
                                <button className="text-btn" onClick={() => setTab("Documents")}>
                                    View all →
                                </button>
                            </div>
                        )}

                        {documents.slice(0, 3).map((doc, i) => (
                            <Document key={i} doc={doc} />
                        ))}
                    </section>
                )}

                {tab === "Documents" && (
                    <section className="page">
                        <div className="page-intro">
                            <span className="eyebrow">YOUR KNOWLEDGE BASE</span>
                            <h1>Documents</h1>
                            <p>Manage your uploaded knowledge sources.</p>
                        </div>

                        <div className="upload-card glass">
                            <div className="upload-icon">⇧</div>
                            <h3>Upload a new document</h3>
                            <p>Select a PDF and add it to your knowledge base.</p>

                            <label className="file-picker">
                                <input
                                    ref={fileRef}
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    onChange={e => {
                                        setFile(e.target.files[0]);
                                        setStatus("");
                                    }}
                                />
                                <span>Choose PDF</span>
                            </label>

                            {file && <p className="selected-file">📄 {file.name}</p>}

                            <button
                                className="primary-btn upload-action"
                                onClick={handleUpload}
                                disabled={uploading || !file}
                            >
                                {uploading ? "Processing..." : "Upload document"}
                            </button>

                            {status && <p className="status-message">{status}</p>}
                        </div>

                        <div className="section-heading">
                            <div>
                                <span className="eyebrow">LIBRARY</span>
                                <h2>All documents ({documents.length})</h2>
                            </div>
                        </div>

                        {documents.length ? (
                            documents.map((doc, i) => <Document key={i} doc={doc} />)
                        ) : (
                            <div className="empty-state glass">
                                <span>▤</span>
                                <h3>No documents yet</h3>
                                <p>Your uploaded PDFs will appear here.</p>
                            </div>
                        )}
                    </section>
                )}

                {tab === "AI Chat" && (
                    <section className="chat-page">
                        <div className="chat-heading">
                            <span className="eyebrow">INTELLIGENT CONVERSATION</span>
                            <h1>Ask your knowledge.</h1>
                            <p>Get answers grounded in your uploaded documents.</p>
                        </div>

                        <div className="chat-panel glass">
                            <div className="chat-messages">
                                {messages.length === 0 && (
                                    <div className="chat-welcome">
                                        <div className="assistant-icon">✧</div>
                                        <h2>What would you like to know?</h2>
                                        <p>Ask a question about your uploaded documents.</p>
                                        <div className="suggestion">
                                            "Which model is used for object detection?"
                                        </div>
                                    </div>
                                )}

                                {messages.map((msg, i) => (
                                    <div
                                        key={i}
                                        className={`message ${msg.role === "user" ? "user-message" : "ai-message"}`}
                                    >
                                        <div className="message-avatar">
                                            {msg.role === "user" ? "A" : "✧"}
                                        </div>

                                        <div className="message-body">
                                            <span className="message-name">
                                                {msg.role === "user" ? "You" : "AI Assistant"}
                                            </span>
                                            <p>{msg.content}</p>

                                            {msg.sources?.length > 0 && (
                                                <div className="sources">
                                                    <span>REFERENCES</span>
                                                    {msg.sources.map((source, j) => (
                                                        <div className="source-item" key={j}>
                                                            <span>▤</span>
                                                            {source.filename}
                                                            <small>Chunk {source.chunk_index}</small>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}

                                {loading && (
                                    <div className="thinking">
                                        <span className="thinking-dot" />
                                        AI is thinking...
                                    </div>
                                )}
                            </div>

                            <form className="chat-input-area" onSubmit={handleChat}>
                                <input
                                    value={question}
                                    onChange={e => setQuestion(e.target.value)}
                                    placeholder="Ask anything about your documents..."
                                />
                                <button
                                    type="submit"
                                    className="send-btn"
                                    disabled={loading || !question.trim()}
                                >
                                    ↑
                                </button>
                            </form>

                            <span className="chat-disclaimer">
                                AI responses are generated using your uploaded documents.
                            </span>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}

function Document({ doc }) {
    return (
        <div className="document-card glass">
            <div className="document-icon">PDF</div>
            <div className="document-info">
                <h3>{doc.name}</h3>
                <p>{doc.chunks} chunks · {doc.characters?.toLocaleString()} characters</p>
            </div>
            <span className="document-status">Processed ✓</span>
        </div>
    );
}

export default App;
