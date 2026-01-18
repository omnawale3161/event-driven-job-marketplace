import { useEffect, useState } from "react";
import "./App.css";

function Jobs() {
  const [applications, setApplications] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [newJobId, setNewJobId] = useState("");
  const [loading, setLoading] = useState(true);


  const fetchApplications = () => {
  setLoading(true);
  fetch("http://localhost:5001/applications")
    .then((res) => res.json())
    .then((data) => {
      setApplications(data);
      setLoading(false);
    })
    .catch(() => setLoading(false));
};


  useEffect(() => {
    document.title = "Jobs | Event-Driven Job Marketplace";
    fetchApplications();
  }, []);

  const applyForJob = async () => {
    await fetch("http://localhost:5001/apply/123", { method: "POST" });
    fetchApplications();
  };

  const deleteApplication = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this job application?"
  );
  if (!confirmDelete) return;

  await fetch(`http://localhost:5001/applications/${id}`, {
    method: "DELETE",
  });

  setApplications(applications.filter((app) => app._id !== id));
};

  const updateApplication = async (id) => {
    if (!newJobId.trim()) {
  alert("Job ID cannot be empty");
  return;
}

    const res = await fetch(`http://localhost:5001/applications/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId: newJobId }),
    });

    const data = await res.json();

    setApplications(
      applications.map((app) =>
        app._id === id ? data.application : app
      )
    );

    setEditingId(null);
    setNewJobId("");
  };

  return (
    <div className="container">
      <h1 className="title">Event-Driven Job Marketplace</h1>

      <button className="apply-btn" onClick={applyForJob}>
        + Apply for Job
      </button>

      <h2 className="subtitle">Applied Jobs</h2>

      {loading ? (
  <p className="empty">Loading applications...</p>
) : applications.length === 0 ? (
  <p className="empty">No applications found</p>
) : (

        <div className="card-grid">
          {applications.map((app) => (
            <div className="card" key={app._id}>
              {editingId === app._id ? (
                <>
                  <input
                    className="input"
                    value={newJobId}
                    onChange={(e) => setNewJobId(e.target.value)}
                  />
                  <button
                    className="save-btn"
                    onClick={() => updateApplication(app._id)}
                  >
                    Save
                  </button>
                </>
              ) : (
                <>
                  <h3>Job ID: {app.jobId}</h3>
                  <p className="date">
                    Applied: {new Date(app.createdAt).toLocaleString()}
                  </p>

                  <div className="actions">
                    <button
                      className="edit-btn"
                      onClick={() => {
                        setEditingId(app._id);
                        setNewJobId(app.jobId);
                      }}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => deleteApplication(app._id)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Jobs;

