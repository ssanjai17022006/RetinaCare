
import { useEffect, useState } from "react";
import {
  Activity,
  Brain,
  ChartNoAxesCombined,
  ChevronRight,
  ClipboardList,
  Clock3,
  Eye,
  FileImage,
  LayoutDashboard,
  Menu,
  Settings,
  ShieldCheck,
  UploadCloud,
  Users,
  X,
} from "lucide-react";
import "./App.css";

const API_URL = "http://localhost:5000/api/screenings";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "New Screening", icon: FileImage },
  { label: "Screening History", icon: ClipboardList },
];

function formatGrade(grade) {
  return grade !== null && grade !== undefined
    ? `Grade ${grade}`
    : "Not available";
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleNavigation = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  return (
    <div className="app-container">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Eye size={25} />
          </div>

          <div>
            <h2>RetinaCare</h2>
            <span>AI Screening Platform</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="nav-section">
          <p className="nav-heading">MAIN MENU</p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`nav-item ${
                  activePage === item.label ? "active" : ""
                }`}
                onClick={() => handleNavigation(item.label)}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {activePage === item.label && (
                  <ChevronRight size={16} className="nav-arrow" />
                )}
              </button>
            );
          })}
        </div>

        <div className="sidebar-bottom">
          <div className="system-status">
            <div className="status-icon">
              <ShieldCheck size={19} />
            </div>

            <div>
              <strong>System Status</strong>
              <span>
                <i className="status-dot" /> Interface running
              </span>
            </div>
          </div>

          <button
            className="nav-item"
            onClick={() => handleNavigation("Settings")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="breadcrumb">RetinaCare / {activePage}</p>
              <h1>{activePage}</h1>
            </div>
          </div>

          <div className="topbar-right">
            <div className="admin-avatar">U</div>

            <div className="admin-info">
              <strong>Guest User</strong>
              <span>Screening Workspace</span>
            </div>
          </div>
        </header>

        {activePage === "Dashboard" && (
          <Dashboard onStart={() => handleNavigation("New Screening")} />
        )}

        {activePage === "New Screening" && <NewScreening />}

        {activePage === "Screening History" && <History />}

        {activePage === "Settings" && <SettingsPage />}
      </main>
    </div>
  );
}

function Dashboard({ onStart }) {
  return (
    <div className="page-content">
      <section className="welcome-section">
        <div>
          <h2>Welcome to RetinaCare</h2>
          <p>
            AI-assisted diabetic retinopathy screening through retinal
            fundus image analysis.
          </p>
        </div>

        <button className="primary-button" onClick={onStart}>
          <UploadCloud size={18} />
          Start New Screening
        </button>
      </section>

      <section className="stats-grid">
        <StatCard
          icon={FileImage}
          label="Total Images Analyzed"
          value="0"
          description="View screening history for records"
        />

        <StatCard
          icon={ClipboardList}
          label="Completed Screenings"
          value="0"
          description="View completed screening records"
        />

        <StatCard
          icon={Users}
          label="Registered Users"
          value="0"
          description="User accounts not configured"
        />

        <StatCard
          icon={Activity}
          label="AI Model Status"
          value="Connected"
          description="Python SVM inference integrated"
          status
        />
      </section>

      <section className="dashboard-grid">
        <div className="panel screening-panel">
          <div className="panel-heading">
            <div>
              <h3>Start a New Screening</h3>
              <p>Begin analysis of a retinal fundus image.</p>
            </div>

            <div className="panel-icon blue">
              <Brain size={21} />
            </div>
          </div>

          <div
            className="upload-card"
            onClick={onStart}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && onStart()}
          >
            <div className="upload-icon">
              <UploadCloud size={30} />
            </div>

            <h4>Upload Retinal Image</h4>

            <p>
              Select a fundus image to begin the diabetic retinopathy
              screening process.
            </p>

            <button
              className="secondary-button"
              onClick={(e) => {
                e.stopPropagation();
                onStart();
              }}
            >
              Choose Image
            </button>

            <span className="file-hint">JPG, JPEG or PNG</span>
          </div>
        </div>

        <div className="panel workflow-panel">
          <div className="panel-heading">
            <div>
              <h3>Screening Workflow</h3>
              <p>How RetinaCare processes an image.</p>
            </div>

            <div className="panel-icon green">
              <ChartNoAxesCombined size={21} />
            </div>
          </div>

          <div className="workflow-list">
            <WorkflowItem
              number="01"
              title="Image Upload"
              description="Upload a retinal fundus image."
            />

            <WorkflowItem
              number="02"
              title="Image Preprocessing"
              description="Prepare the retinal image for analysis."
            />

            <WorkflowItem
              number="03"
              title="AI Analysis"
              description="Extract 18 features and classify using SVM."
            />

            <WorkflowItem
              number="04"
              title="Results & Explanation"
              description="Review the predicted grade."
              last
            />
          </div>
        </div>
      </section>

      <section className="panel history-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent Screenings</h3>
            <p>Your latest retinal image analyses will appear here.</p>
          </div>

          <Clock3 size={21} className="muted-icon" />
        </div>

        <div className="empty-state">
          <div className="empty-icon">
            <FileImage size={28} />
          </div>

          <h4>View your screening records</h4>

          <p>
            Your uploaded images and prediction results are available
            in Screening History.
          </p>

          <button
            className="text-button"
            onClick={() => window.location.hash = "history"}
          >
            Screening History <ChevronRight size={16} />
          </button>
        </div>
      </section>

      <footer className="app-footer">
        <span>RetinaCare © 2026</span>
        <span>AI-assisted screening support · Not a medical diagnosis</span>
      </footer>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, description, status }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>

        <div className="stat-icon">
          <Icon size={20} />
        </div>
      </div>

      <h3>{value}</h3>

      <p className={status ? "pending-text" : ""}>{description}</p>
    </div>
  );
}

function WorkflowItem({ number, title, description, last }) {
  return (
    <div className="workflow-item">
      <div className="workflow-number">{number}</div>

      <div className="workflow-text">
        <strong>{title}</strong>
        <span>{description}</span>
      </div>

      {!last && (
        <ChevronRight size={17} className="workflow-chevron" />
      )}
    </div>
  );
}

function NewScreening() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [patientId, setPatientId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [uploadedRecord, setUploadedRecord] = useState(null);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleFile = (file) => {
    if (!file) return;

    setMessage("");
    setUploadedRecord(null);

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setMessage("Please select a JPG or PNG image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must not exceed 5 MB.");
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!patientId.trim()) {
      setMessage("Please enter a Patient ID.");
      return;
    }

    if (!selectedFile) {
      setMessage("Please select a retinal image.");
      return;
    }

    setLoading(true);
    setMessage("");
    setUploadedRecord(null);

    try {
      const formData = new FormData();

      formData.append("patientId", patientId.trim());
      formData.append("retinaImage", selectedFile);

      const response = await fetch(`${API_URL}/upload`, {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (result.data) {
        setUploadedRecord(result.data);
      }

      if (!response.ok) {
        throw new Error(
          result.message || "Image upload or screening failed."
        );
      }

      if (result.data?.status === "Completed") {
        setMessage("Retinal image analyzed successfully!");
      } else {
        setMessage(
          result.message || "Screening could not be completed."
        );
      }
    } catch (error) {
      setMessage(error.message || "Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <section className="welcome-section">
        <div>
          <h2>New Retinal Screening</h2>
          <p>Upload a retinal fundus photograph for analysis.</p>
        </div>
      </section>

      <section className="panel new-screening-panel">
        <div className="panel-heading">
          <div>
            <h3>Retinal Image Upload</h3>
            <p>Choose a clear retinal fundus image.</p>
          </div>

          <div className="panel-icon blue">
            <Eye size={21} />
          </div>
        </div>

        <div className="patient-field">
          <label htmlFor="patientId">Patient ID</label>

          <input
            id="patientId"
            type="text"
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            placeholder="Enter Patient ID"
            disabled={loading}
          />
        </div>

        <label className="upload-card file-picker">
          <input
            type="file"
            accept="image/jpeg,image/png"
            disabled={loading}
            onChange={(e) => handleFile(e.target.files?.[0])}
          />

          {preview ? (
            <>
              <img
                className="image-preview"
                src={preview}
                alt="Selected retinal preview"
              />

              <h4>{selectedFile.name}</h4>

              <p>
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>

              <span className="file-hint">Choose another image</span>
            </>
          ) : (
            <>
              <div className="upload-icon">
                <UploadCloud size={30} />
              </div>

              <h4>Choose a retinal image</h4>

              <p>Click to browse JPG or PNG files.</p>

              <span className="file-hint">
                Maximum file size: 5 MB
              </span>
            </>
          )}
        </label>

        <div className="notice">
          <ShieldCheck size={20} />

          <p>
            Your retinal image is processed using image preprocessing,
            18-feature extraction and an SVM classifier. The predicted
            grade is stored in the RetinaCare database. This result
            supports screening and is not a medical diagnosis.
          </p>
        </div>

        {message && (
          <p
            role="status"
            className="upload-message"
            aria-live="polite"
          >
            {message}
          </p>
        )}

        {uploadedRecord && (
          <div className="upload-result">
            <p>
              <strong>Record ID:</strong> {uploadedRecord._id}
            </p>

            <p>
              <strong>Patient ID:</strong> {uploadedRecord.patientId}
            </p>

            <p>
              <strong>Status:</strong> {uploadedRecord.status}
            </p>

            {uploadedRecord.status === "Completed" && (
              <>
                <p>
                  <strong>Predicted Grade:</strong>{" "}
                  {formatGrade(uploadedRecord.predictedGrade)}
                </p>

                <p>
                  <strong>Explanation:</strong>{" "}
                  {uploadedRecord.explanation}
                </p>

                <p>
                  <strong>Confidence:</strong> Not reported
                  (raw SVM scores are not probabilities).
                </p>
              </>
            )}

            {uploadedRecord.status === "Failed" && (
              <p>
                AI screening could not be completed. Please try again.
              </p>
            )}
          </div>
        )}

        <button
          className="primary-button"
          disabled={!selectedFile || loading}
          onClick={handleUpload}
        >
          <Brain size={18} />

          {loading ? "Processing..." : "Upload & Analyze"}
        </button>
      </section>
    </div>
  );
}

function History() {
  const [screenings, setScreenings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchScreenings = async () => {
      try {
        const response = await fetch(API_URL);

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load screening records."
          );
        }

        setScreenings(result.data || []);
      } catch (err) {
        setError(err.message || "Unable to connect to the backend.");
      } finally {
        setLoading(false);
      }
    };

    fetchScreenings();
  }, []);

  return (
    <div className="page-content">
      <section className="welcome-section">
        <div>
          <h2>Screening History</h2>
          <p>Review previously uploaded retinal screening records.</p>
        </div>
      </section>

      <section className="panel">
        {loading ? (
          <p>Loading screening records...</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : screenings.length === 0 ? (
          <div className="empty-state">
            <ClipboardList size={32} />

            <h4>No records available</h4>

            <p>Uploaded screening records will appear here.</p>
          </div>
        ) : (
          <>
            <div className="panel-heading">
              <div>
                <h3>Screening Records</h3>
                <p>{screenings.length} record(s) found</p>
              </div>
            </div>

            {screenings.map((record) => (
              <div
                className="screening-history-item"
                key={record._id}
              >
                <h4>Patient ID: {record.patientId}</h4>

                <p>
                  <strong>Image:</strong> {record.imageName}
                </p>

                <p>
                  <strong>Status:</strong> {record.status}
                </p>

                <p>
                  <strong>Predicted Grade:</strong>{" "}
                  {record.status === "Completed"
                    ? formatGrade(record.predictedGrade)
                    : "Not available"}
                </p>

                {record.explanation && (
                  <p>
                    <strong>Explanation:</strong> {record.explanation}
                  </p>
                )}

                <p>
                  <strong>Date:</strong>{" "}
                  {new Date(record.createdAt).toLocaleString()}
                </p>

                <p>
                  <strong>Record ID:</strong> {record._id}
                </p>

                {record.status === "Completed" && (
                  <p>
                    <strong>Confidence:</strong> Not reported
                    (raw SVM scores are not probabilities).
                  </p>
                )}
              </div>
            ))}
          </>
        )}
      </section>
    </div>
  );
}

function SettingsPage() {
  return (
    <div className="page-content">
      <section className="welcome-section">
        <div>
          <h2>Settings</h2>
          <p>Application configuration and system information.</p>
        </div>
      </section>

      <section className="panel">
        <h3>Application Information</h3>

        <p className="settings-description">
          RetinaCare — AI-assisted diabetic retinopathy screening.
        </p>

        <p className="settings-description">
          Frontend: React.js · Build tool: Vite
        </p>

        <p className="settings-description">
          Backend: Node.js and Express.js
        </p>

        <p className="settings-description">
          Database: MongoDB Atlas
        </p>

        <p className="settings-description">
          AI Model: Python-based SVM classifier
        </p>

        <p className="settings-description">
          Inference: Image preprocessing, 18-feature extraction
          and SVM classification
        </p>
      </section>
    </div>
  );
}

export default App;
