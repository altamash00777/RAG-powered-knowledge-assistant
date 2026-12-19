
import { useState } from "react";
import API from "../services/api";

function ChatInterface() {
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!question.trim() || loading) return;

        const userQuestion = question.trim();

        setMessages((prev) => [
            ...prev,
            { role: "user", content: userQuestion }
        ]);

        setQuestion("");
        setLoading(true);

        try {
            const response = await API.post("/chat", {
                question: userQuestion
            });

            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: response.data.answer,
                    sources: response.data.sources || []
                }
            ]);
        } catch (error) {
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: "Something went wrong. Please try again.",
                    sources: []
                }
            ]);

            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="chat-panel glass-panel">
            <div className="chat-header">
                <div>
                    <span className="section-label">AI CONVERSATION</span>
                    <h2>Ask your knowledge base</h2>
                </div>
                <span className="system-status">
                    <span className="live-dot"></span>
                    RAG ACTIVE
                </span>
            </div>

            <div className="chat-messages">
                {messages.length === 0 && (
                    <div className="chat-empty">
                        <div className="upload-icon">✦</div>
                        <h3>Start exploring your documents</h3>
                        <p>
                            Ask a question and let AI find the
                            relevant information for you.
                        </p>
                    </div>
                )}

                {messages.map((message, index) => (
                    <div
                        key={index}
                        className={`message ${message.role}`}
                    >
                        <div className="message-role">
                            {message.role === "user"
                                ? "YOU"
                                : "KNOWLEDGE AI"}
                        </div>

                        <div className="message-content">
                            {message.content}
                        </div>

                        {message.sources?.length > 0 && (
                            <div className="sources">
                                <span className="section-label">
                                    SOURCES
                                </span>

                                {message.sources.map((source, i) => (
                                    <div
                                        className="source-item"
                                        key={i}
                                    >
                                        <span>↳</span>
                                        {source.filename}
                                        <span className="chunk-label">
                                            Chunk {source.chunk_index}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}

                {loading && (
                    <div className="message assistant">
                        <div className="message-role">
                            KNOWLEDGE AI
                        </div>
                        <div className="loading-text">
                            Searching knowledge base...
                        </div>
                    </div>
                )}
            </div>

            <form className="chat-input-area" onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Ask anything about your documents..."
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    disabled={loading}
                />

                <button type="submit" disabled={loading || !question.trim()}>
                    {loading ? "..." : "↑"}
                </button>
            </form>
        </section>
    );
}

export default ChatInterface;
