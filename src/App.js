// src/App.js
import React, { useState } from "react";
import { Container, Row, Col, Card, Button, Form, Modal } from "react-bootstrap";
import "./App.css"; // We'll add custom styles here
import axios from "axios";

function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [prediction, setPrediction] = useState("");
  const [hashTable, setHashTable] = useState({});
  const [queue, setQueue] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const handlePredict = async () => {
    if (!file) return alert("Please upload an image first!");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post("http://127.0.0.1:8000/predict", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setPrediction(res.data.prediction);

      // Update hash table
      const newHash = { ...hashTable, [file.name]: res.data.prediction };
      setHashTable(newHash);

      // Update queue (FIFO last 10 predictions)
      const newQueue = [res.data.prediction, ...queue].slice(0, 10);
      setQueue(newQueue);
    } catch (err) {
      console.error(err);
      alert("Something went wrong. Check backend is running.");
    }
  };

  const resetData = () => {
    setQueue([]);
    setHashTable({});
    setPrediction("");
    setPreview(null);
    setFile(null);
  };

  return (
    <div className="App">
      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <Button variant="light" onClick={() => setSidebarOpen(false)} className="close-btn">✖</Button>
        <div className="sidebar-content">
          <Button variant="outline-primary" className="mb-2" onClick={() => setShowInstructions(true)}>📌 Instructions</Button>
          <Button variant="outline-info" className="mb-2" onClick={() => setShowAbout(true)}>ℹ️ About Project</Button>
          <Button variant="outline-danger" onClick={resetData}>♻️ Reset Data</Button>
        </div>
      </div>

      <header className="header">
  <Button variant="light" className="hamburger" onClick={() => setSidebarOpen(true)}>☰</Button>
  <div>
    <h1>👁️ Cataract Detection with AI</h1>
    <p>Upload an eye image to check if it's Normal or Cataract</p>
  </div>
</header>

      <Container className="main mt-5">
        <Row className="justify-content-center">
          {/* Upload Card */}
          <Col md={6}>
            <Card className="upload-card shadow-lg p-4 text-center">
              <Form.Group>
                <Form.Label>
                  📂 Drag & Drop an eye image here or click to upload
                </Form.Label>
                <Form.Control type="file" accept=".jpg,.jpeg,.png" onChange={handleFileChange} />
              </Form.Group>
              {preview && <img src={preview} alt="preview" className="preview-img mt-3" />}
              <Button className="mt-3" variant="primary" onClick={handlePredict}>🔍 Predict</Button>
            </Card>
          </Col>

          {/* Prediction Result */}
          {prediction && (
            <Col md={4} className="mt-3">
              <Card className={`prediction-card shadow-lg p-3 text-center ${prediction === "Normal" ? "normal" : "cataract"}`}>
                {prediction === "Normal" ? "✅ Eye is Normal" : "⚠️ Cataract Detected"}
              </Card>
            </Col>
          )}
        </Row>

        {/* Data Structures */}
        <Row className="mt-5">
          <Col md={6}>
            <Card className="shadow-sm p-3">
              <h5>Hash Table 🔑</h5>
              {Object.keys(hashTable).length === 0 ? <p>No predictions yet</p> :
                <ul>
                  {Object.entries(hashTable).map(([name, pred]) => (
                    <li key={name}>{name} → {pred}</li>
                  ))}
                </ul>
              }
            </Card>
          </Col>
          <Col md={6}>
            <Card className="shadow-sm p-3">
              <h5>Queue 📋 (Last 10)</h5>
              {queue.length === 0 ? <p>No predictions yet</p> :
                <ul>
                  {queue.map((pred, idx) => <li key={idx}>{pred}</li>)}
                </ul>
              }
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Footer */}
      <footer className="footer mt-5">
        👩‍💻 Developed by Nandini | Guided AI Cataract Project 💻 📊 📖
      </footer>

      {/* Instructions Modal */}
      <Modal show={showInstructions} onHide={() => setShowInstructions(false)}>
        <Modal.Header closeButton>
          <Modal.Title>📌 Instructions</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <ol>
            <li>Upload a .jpg, .jpeg, or .png eye image.</li>
            <li>Click Predict.</li>
            <li>Check the result in the Prediction box.</li>
            <li>Data structures update automatically.</li>
          </ol>
        </Modal.Body>
      </Modal>

      {/* About Modal */}
      <Modal show={showAbout} onHide={() => setShowAbout(false)}>
        <Modal.Header closeButton>
          <Modal.Title>ℹ️ About Project</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          This project uses Deep Learning (CNN) + Data Structures to classify Cataract vs Normal Eye Images. Built with TensorFlow, FastAPI & React.
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default App;
