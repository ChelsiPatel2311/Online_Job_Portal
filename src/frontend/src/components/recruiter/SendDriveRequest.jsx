import { useState, useEffect } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { formatDate } from "../../utils/helpers";

const inp = { width:"100%", border:"2px solid #e1e4e8", borderRadius:"8px", padding:"10px 14px", fontSize:"14px", outline:"none", fontFamily:"inherit", boxSizing:"border-box" };
const lbl = { display:"block", fontWeight:"600", marginBottom:"6px", fontSize:"13px", color:"#333" };

const STATUS_STYLES = {
  pending:  { bg:"#fff3e0", color:"#e65100", border:"#ffcc02" },
  approved: { bg:"#e8f5e9", color:"#1b5e20", border:"#a5d6a7" },
  rejected: { bg:"#ffebee", color:"#b71c1c", border:"#ef9a9a" },
};

const SectionHead = ({ t }) => (
  <div style={{ fontSize:"13px", fontWeight:"800", color:"#1565c0", textTransform:"uppercase", letterSpacing:"0.8px", borderBottom:"2px solid #e3f2fd", paddingBottom:"8px", marginBottom:"16px", marginTop:"24px" }}>{t}</div>
);

const SendDriveRequest = () => {
  const [tab, setTab] = useState("send");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [requests, setRequests] = useState([]);
  const [reqLoading, setReqLoading] = useState(false);
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  const [branches, setBranches] = useState([]);
  const [newBranch, setNewBranch] = useState("");
  const [form, setForm] = useState({ companyName:"", companyEmail:"", companyWebsite:"", industryType:"", jobTitle:"", jobDescription:"", numberOfVacancies:"", proposedDate:"", venue:"", selectionProcess:"", salaryPackage:"", minimumCgpa:"", notifyEmail:"" });
  const [errors, setErrors] = useState({});

  useEffect(() => { if (tab === "history") fetchMyRequests(); }, [tab]);

  const fetchMyRequests = async () => {
    try { setReqLoading(true); const res = await axiosInstance.get("/drive-requests/mine"); setRequests(res.data.data || []); }
    catch (err) { console.error(err.message); }
    finally { setReqLoading(false); }
  };

  const set = (f, v) => { setForm(p => ({ ...p, [f]: v })); if (errors[f]) setErrors(p => ({ ...p, [f]: "" })); };
  const addTag = (arr, setArr, val, setVal) => { const t = val.trim(); if (t && !arr.includes(t)) { setArr([...arr, t]); setVal(""); } };
  const removeTag = (arr, setArr, i) => setArr(arr.filter((_, idx) => idx !== i));

  const validate = () => {
    const errs = {};
    if (!form.companyName.trim()) errs.companyName = "Company name is required";
    if (!form.jobTitle.trim()) errs.jobTitle = "Job title is required";
    if (!form.numberOfVacancies) errs.numberOfVacancies = "Number of vacancies is required";
    if (!form.proposedDate) errs.proposedDate = "Proposed date is required";
    else if (new Date(form.proposedDate) <= new Date()) errs.proposedDate = "Date must be in the future";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setSuccess("");
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    try {
      setLoading(true);
      await axiosInstance.post("/drive-requests", { ...form, numberOfVacancies: parseInt(form.numberOfVacancies), minimumCgpa: parseFloat(form.minimumCgpa) || 0, eligibleBranches: branches, requiredSkills: skills });
      setSuccess("Company notification sent to Campus Coordinator successfully! You will be notified by email once reviewed.");
      setForm({ companyName:"", companyEmail:"", companyWebsite:"", industryType:"", jobTitle:"", jobDescription:"", numberOfVacancies:"", proposedDate:"", venue:"", selectionProcess:"", salaryPackage:"", minimumCgpa:"", notifyEmail:"" });
      setSkills([]); setBranches([]); setErrors({});
      setTimeout(() => { setSuccess(""); setTab("history"); fetchMyRequests(); }, 2500);
    } catch (err) { setError(err.response?.data?.message || "Failed to send"); }
    finally { setLoading(false); }
  };

  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  return (
    <div>
      <div style={{ display:"flex", gap:"10px", marginBottom:"24px", borderBottom:"2px solid #e8eaf0" }}>
        {[{ id:"send", label:"Send New Notification" }, { id:"history", label:"My Sent Notifications" }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{ padding:"10px 20px", border:"none", cursor:"pointer", fontWeight:"700", fontSize:"14px", background:"none", borderBottom: tab === t.id ? "3px solid #1565c0" : "3px solid transparent", color: tab === t.id ? "#1565c0" : "#666", marginBottom:"-2px" }}>{t.label}</button>
        ))}
      </div>

      {tab === "send" && (
        <form onSubmit={handleSubmit} noValidate>
          {error && <div style={{ background:"#ffebee", color:"#c62828", padding:"12px 16px", borderRadius:"8px", marginBottom:"16px", fontSize:"14px" }}>{error}</div>}
          {success && <div style={{ background:"#e8f5e9", color:"#1b5e20", padding:"12px 16px", borderRadius:"8px", marginBottom:"16px", fontSize:"14px", fontWeight:"700" }}>✅ {success}</div>}

          <SectionHead t="Company Information" />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px", marginBottom:"4px" }}>
            <div>
              <label style={lbl}>Company Name *</label>
              <input type="text" value={form.companyName} onChange={e => set("companyName", e.target.value)} placeholder="e.g., TCS, Infosys" style={{ ...inp, borderColor: errors.companyName ? "#ff4444" : "#e1e4e8" }} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor=errors.companyName?"#ff4444":"#e1e4e8"} />
              {errors.companyName && <div style={{ color:"#ff4444", fontSize:"12px", marginTop:"4px" }}>{errors.companyName}</div>}
            </div>
            <div>
              <label style={lbl}>Industry Type</label>
              <input type="text" value={form.industryType} onChange={e => set("industryType", e.target.value)} placeholder="e.g., IT, Finance" style={inp} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor="#e1e4e8"} />
            </div>
            <div>
              <label style={lbl}>Company Email</label>
              <input type="email" value={form.companyEmail} onChange={e => set("companyEmail", e.target.value)} placeholder="hr@company.com" style={inp} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor="#e1e4e8"} />
            </div>
            <div>
              <label style={lbl}>Company Website</label>
              <input type="url" value={form.companyWebsite} onChange={e => set("companyWebsite", e.target.value)} placeholder="https://company.com" style={inp} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor="#e1e4e8"} />
            </div>
            <div style={{ gridColumn:"1 / -1" }}>
              <label style={lbl}>Send Notification To (Email) <span style={{ color:"#e65100", fontSize:"12px", fontWeight:"400" }}>— specific email address to notify</span></label>
              <input type="email" value={form.notifyEmail} onChange={e => set("notifyEmail", e.target.value)} placeholder="e.g., coordinator@college.edu or any specific email" style={{ ...inp, borderColor:"#e1e4e8" }} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor="#e1e4e8"} />
              <p style={{ fontSize:"11px", color:"#888", marginTop:"4px" }}>If filled, the drive request notification email will also be sent to this address in addition to all registered coordinators.</p>
            </div>
          </div>

          <SectionHead t="Drive & Job Details" />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px", marginBottom:"4px" }}>
            <div>
              <label style={lbl}>Job Title *</label>
              <input type="text" value={form.jobTitle} onChange={e => set("jobTitle", e.target.value)} placeholder="e.g., Software Engineer" style={{ ...inp, borderColor: errors.jobTitle ? "#ff4444" : "#e1e4e8" }} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor=errors.jobTitle?"#ff4444":"#e1e4e8"} />
              {errors.jobTitle && <div style={{ color:"#ff4444", fontSize:"12px", marginTop:"4px" }}>{errors.jobTitle}</div>}
            </div>
            <div>
              <label style={lbl}>Number of Vacancies *</label>
              <input type="number" min="1" value={form.numberOfVacancies} onChange={e => set("numberOfVacancies", e.target.value)} placeholder="e.g., 10" style={{ ...inp, borderColor: errors.numberOfVacancies ? "#ff4444" : "#e1e4e8" }} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor=errors.numberOfVacancies?"#ff4444":"#e1e4e8"} />
              {errors.numberOfVacancies && <div style={{ color:"#ff4444", fontSize:"12px", marginTop:"4px" }}>{errors.numberOfVacancies}</div>}
            </div>
            <div>
              <label style={lbl}>Proposed Drive Date *</label>
              <input type="date" min={minDate} value={form.proposedDate} onChange={e => set("proposedDate", e.target.value)} style={{ ...inp, borderColor: errors.proposedDate ? "#ff4444" : "#e1e4e8" }} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor=errors.proposedDate?"#ff4444":"#e1e4e8"} />
              {errors.proposedDate && <div style={{ color:"#ff4444", fontSize:"12px", marginTop:"4px" }}>{errors.proposedDate}</div>}
            </div>
            <div>
              <label style={lbl}>Venue</label>
              <input type="text" value={form.venue} onChange={e => set("venue", e.target.value)} placeholder="e.g., Main Auditorium" style={inp} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor="#e1e4e8"} />
            </div>
            <div>
              <label style={lbl}>Salary Package</label>
              <input type="text" value={form.salaryPackage} onChange={e => set("salaryPackage", e.target.value)} placeholder="e.g., 6-8 LPA" style={inp} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor="#e1e4e8"} />
            </div>
            <div>
              <label style={lbl}>Minimum CGPA</label>
              <input type="number" step="0.1" min="0" max="10" value={form.minimumCgpa} onChange={e => set("minimumCgpa", e.target.value)} placeholder="e.g., 7.0" style={inp} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor="#e1e4e8"} />
            </div>
            <div style={{ gridColumn:"1 / -1" }}>
              <label style={lbl}>Selection Process</label>
              <input type="text" value={form.selectionProcess} onChange={e => set("selectionProcess", e.target.value)} placeholder="e.g., Written Test → Technical Interview → HR" style={inp} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor="#e1e4e8"} />
            </div>
            <div style={{ gridColumn:"1 / -1" }}>
              <label style={lbl}>Job Description</label>
              <textarea value={form.jobDescription} onChange={e => set("jobDescription", e.target.value)} rows="3" placeholder="Describe the role and responsibilities..." style={{ ...inp, resize:"vertical" }} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor="#e1e4e8"} />
            </div>
          </div>

          <SectionHead t="Eligible Branches" />
          <div style={{ display:"flex", gap:"10px", marginBottom:"10px" }}>
            <input type="text" value={newBranch} onChange={e => setNewBranch(e.target.value)} onKeyDown={e => { if (e.key==="Enter") { e.preventDefault(); addTag(branches, setBranches, newBranch, setNewBranch); }}} placeholder="e.g., CSE, IT, ECE" style={{ ...inp, flex:1 }} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor="#e1e4e8"} />
            <button type="button" onClick={() => addTag(branches, setBranches, newBranch, setNewBranch)} style={{ background:"#1565c0", color:"white", border:"none", padding:"10px 18px", borderRadius:"8px", cursor:"pointer", fontWeight:"600", fontSize:"13px" }}>+ Add</button>
          </div>
          {branches.length > 0 && <div style={{ display:"flex", flexWrap:"wrap", gap:"8px", marginBottom:"16px" }}>{branches.map((b, i) => (<span key={i} style={{ background:"#e3f2fd", color:"#1565c0", border:"1px solid #90caf9", padding:"5px 12px", borderRadius:"16px", fontSize:"13px", fontWeight:"600", display:"flex", alignItems:"center", gap:"6px" }}>{b}<button type="button" onClick={() => removeTag(branches, setBranches, i)} style={{ background:"none", border:"none", cursor:"pointer", color:"#c62828", fontSize:"16px", lineHeight:1, padding:0 }}>x</button></span>))}</div>}

          <SectionHead t="Required Skills" />
          <div style={{ display:"flex", gap:"10px", marginBottom:"10px" }}>
            <input type="text" value={newSkill} onChange={e => setNewSkill(e.target.value)} onKeyDown={e => { if (e.key==="Enter") { e.preventDefault(); addTag(skills, setSkills, newSkill, setNewSkill); }}} placeholder="e.g., Java, Python, SQL" style={{ ...inp, flex:1 }} onFocus={e => e.target.style.borderColor="#1565c0"} onBlur={e => e.target.style.borderColor="#e1e4e8"} />
            <button type="button" onClick={() => addTag(skills, setSkills, newSkill, setNewSkill)} style={{ background:"#1565c0", color:"white", border:"none", padding:"10px 18px", borderRadius:"8px", cursor:"pointer", fontWeight:"600", fontSize:"13px" }}>+ Add</button>
          </div>
          {skills.length > 0 && <div style={{ display:"flex", flexWrap:"wrap", gap:"8px", marginBottom:"24px" }}>{skills.map((s, i) => (<span key={i} style={{ background:"#f0f0ff", color:"#667eea", border:"1px solid #c5cae9", padding:"5px 12px", borderRadius:"16px", fontSize:"13px", fontWeight:"600", display:"flex", alignItems:"center", gap:"6px" }}>{s}<button type="button" onClick={() => removeTag(skills, setSkills, i)} style={{ background:"none", border:"none", cursor:"pointer", color:"#c62828", fontSize:"16px", lineHeight:1, padding:0 }}>x</button></span>))}</div>}

          <button type="submit" disabled={loading} style={{ background: loading ? "#ccc" : "#1565c0", color:"white", border:"none", padding:"13px 40px", borderRadius:"8px", fontWeight:"700", fontSize:"15px", cursor: loading ? "not-allowed" : "pointer", width:"100%", marginTop:"8px" }}>
            {loading ? "Sending..." : "Send Company Notification to Coordinator"}
          </button>
          <p style={{ textAlign:"center", color:"#999", fontSize:"12px", marginTop:"8px" }}>The coordinator will review and approve or reject. You will be notified by email.</p>
        </form>
      )}

      {tab === "history" && (
        <div>
          {reqLoading ? (
            <div style={{ textAlign:"center", padding:"40px", color:"#999" }}>Loading...</div>
          ) : requests.length === 0 ? (
            <div style={{ textAlign:"center", padding:"60px", color:"#999", background:"#f8f9ff", borderRadius:"12px", border:"1px dashed #e1e4e8" }}>
              <p style={{ fontSize:"16px", marginBottom:"8px" }}>No notifications sent yet.</p>
              <button onClick={() => setTab("send")} style={{ background:"#1565c0", color:"white", border:"none", padding:"10px 24px", borderRadius:"8px", cursor:"pointer", fontWeight:"600" }}>Send First Notification</button>
            </div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
              {requests.map(req => {
                const ss = STATUS_STYLES[req.status] || { bg:"#f5f5f5", color:"#333", border:"#e1e4e8" };
                return (
                  <div key={req._id} style={{ background:"white", border:`1px solid ${ss.border}`, borderRadius:"12px", padding:"20px", borderLeft:`4px solid ${ss.border}` }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:"10px", marginBottom:"12px" }}>
                      <div>
                        <div style={{ fontWeight:"800", color:"#1a1a2e", fontSize:"17px", marginBottom:"4px" }}>{req.companyName}</div>
                        <div style={{ color:"#555", fontSize:"14px", marginBottom:"4px" }}>{req.jobTitle} · {req.numberOfVacancies} vacancies · {req.salaryPackage || "Package N/A"}</div>
                        <div style={{ color:"#999", fontSize:"12px" }}>Proposed: {formatDate(req.proposedDate)} · Sent: {formatDate(req.createdAt)}</div>
                      </div>
                      <span style={{ background:ss.bg, color:ss.color, padding:"5px 16px", borderRadius:"12px", fontSize:"13px", fontWeight:"700", textTransform:"capitalize", border:`1px solid ${ss.border}` }}>{req.status}</span>
                    </div>

                    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(160px, 1fr))", gap:"10px", marginBottom:"12px" }}>
                      {req.venue && <div><div style={{ fontSize:"11px", color:"#999", fontWeight:"600", textTransform:"uppercase" }}>Venue</div><div style={{ fontWeight:"600", fontSize:"13px", color:"#1a1a2e" }}>{req.venue}</div></div>}
                      {req.minimumCgpa > 0 && <div><div style={{ fontSize:"11px", color:"#999", fontWeight:"600", textTransform:"uppercase" }}>Min CGPA</div><div style={{ fontWeight:"600", fontSize:"13px", color:"#1a1a2e" }}>{req.minimumCgpa}</div></div>}
                      {req.selectionProcess && <div><div style={{ fontSize:"11px", color:"#999", fontWeight:"600", textTransform:"uppercase" }}>Selection</div><div style={{ fontWeight:"600", fontSize:"13px", color:"#1a1a2e" }}>{req.selectionProcess}</div></div>}
                      {req.industryType && <div><div style={{ fontSize:"11px", color:"#999", fontWeight:"600", textTransform:"uppercase" }}>Industry</div><div style={{ fontWeight:"600", fontSize:"13px", color:"#1a1a2e" }}>{req.industryType}</div></div>}
                    </div>

                    {req.eligibleBranches?.length > 0 && (
                      <div style={{ marginBottom:"10px" }}>
                        <div style={{ fontSize:"11px", color:"#999", fontWeight:"600", textTransform:"uppercase", marginBottom:"6px" }}>Eligible Branches</div>
                        <div style={{ display:"flex", flexWrap:"wrap", gap:"6px" }}>{req.eligibleBranches.map((b, i) => <span key={i} style={{ background:"#e3f2fd", color:"#1565c0", padding:"3px 10px", borderRadius:"10px", fontSize:"12px", fontWeight:"600" }}>{b}</span>)}</div>
                      </div>
                    )}

                    {req.requiredSkills?.length > 0 && (
                      <div style={{ marginBottom:"10px" }}>
                        <div style={{ fontSize:"11px", color:"#999", fontWeight:"600", textTransform:"uppercase", marginBottom:"6px" }}>Required Skills</div>
                        <div style={{ display:"flex", flexWrap:"wrap", gap:"6px" }}>{req.requiredSkills.map((s, i) => <span key={i} style={{ background:"#f0f0ff", color:"#667eea", padding:"3px 10px", borderRadius:"10px", fontSize:"12px", fontWeight:"600" }}>{s}</span>)}</div>
                      </div>
                    )}

                    {req.coordinatorNote && (
                      <div style={{ background: req.status==="approved" ? "#e8f5e9" : "#fff3e0", padding:"10px 14px", borderRadius:"8px", fontSize:"13px", color: req.status==="approved" ? "#1b5e20" : "#e65100", marginTop:"8px", border:`1px solid ${req.status==="approved" ? "#a5d6a7" : "#ffe082"}` }}>
                        <strong>Coordinator Note:</strong> {req.coordinatorNote}
                      </div>
                    )}

                    {req.status === "approved" && (
                      <div style={{ background:"#e8f5e9", padding:"10px 14px", borderRadius:"8px", fontSize:"13px", color:"#1b5e20", fontWeight:"700", marginTop:"8px", border:"1px solid #a5d6a7" }}>
                        Approved! Placement drive has been created. You were notified by email.
                      </div>
                    )}
                    {req.status === "rejected" && (
                      <div style={{ background:"#ffebee", padding:"10px 14px", borderRadius:"8px", fontSize:"13px", color:"#b71c1c", fontWeight:"600", marginTop:"8px", border:"1px solid #ef9a9a" }}>
                        Rejected. You were notified by email. You may send a revised notification.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SendDriveRequest;
