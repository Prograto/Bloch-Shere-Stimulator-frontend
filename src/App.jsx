import React, { useState } from "react";
import BlochSphere from "./BlochSphere";

const DEFAULT_BELL = {
  n_qubits: 2,
  gates: [
    { name: "h", targets: [0] },
    { name: "cx", controls: [0], targets: [1] }
  ]
};

export default function App() {
  const [numQubits, setNumQubits] = useState(2);
  const [gates, setGates] = useState(DEFAULT_BELL.gates);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Inputs for adding gates
  const [gateName, setGateName] = useState("h");
  const [target, setTarget] = useState(0);
  const [control, setControl] = useState("");

  // Build payload dynamically
  const payload = { n_qubits: numQubits, gates };

  async function runSim() {
    setLoading(true);
    try {
      const resp = await fetch("https://bloch-shere-stimulator-backend.onrender.com/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await resp.json();
      if (!resp.ok) {
        alert("Error: " + (data.error || "unknown"));
      } else {
        setResult(data);
      }
    } catch (err) {
      alert("Request failed: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  function addGate() {
    const newGate = { name: gateName, targets: [parseInt(target)] };
    if (control !== "" && !isNaN(parseInt(control))) {
      newGate.controls = [parseInt(control)];
    }
    setGates([...gates, newGate]);
  }

  function removeGate(index) {
    setGates(gates.filter((_, i) => i !== index));
  }

  function clearCircuit() {
    setGates([]);
    setResult(null);
  }

  function loadTemplate(template) {
    if (template === "bell") {
      setNumQubits(2);
      setGates(DEFAULT_BELL.gates);
    }
    if (template === "ghz3") {
      setNumQubits(3);
      setGates([
        { name: "h", targets: [0] },
        { name: "cx", controls: [0], targets: [1] },
        { name: "cx", controls: [0], targets: [2] },
      ]);
    }
    if (template === "plus") {
      setNumQubits(1);
      setGates([{ name: "h", targets: [0] }]);
    }
    setResult(null);
  }

  return (
    <div className="app">
      {/* LEFT PANEL */}
      <div className="left">
        <h2>Quantum State Visualizer</h2>

        {/* Qubit selection */}
        <div style={{ marginBottom: "10px" }}>
          <label>Number of Qubits: </label>
          <input
            type="number"
            value={numQubits}
            min="1"
            max="6"
            onChange={(e) => setNumQubits(parseInt(e.target.value))}
            style={{ width: "60px", marginLeft: "5px" }}
          />
        </div>

        {/* Gate selection */}
        <div>
          <label>Gate: </label>
          <select value={gateName} onChange={(e) => setGateName(e.target.value)}>
            <option value="h">H</option>
            <option value="x">X</option>
            <option value="y">Y</option>
            <option value="z">Z</option>
            <option value="rx">RX</option>
            <option value="ry">RY</option>
            <option value="rz">RZ</option>
            <option value="cx">CX</option>
            <option value="cz">CZ</option>
            <option value="swap">SWAP</option>
          </select>
        </div>

        <div>
          <label>Target Qubit: </label>
          <select
            value={target}
            onChange={(e) => setTarget(parseInt(e.target.value))}
          >
            {Array.from({ length: numQubits }, (_, i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </div>

        {(gateName === "cx" || gateName === "cz" || gateName === "swap") && (
          <div>
            <label>Control Qubit: </label>
            <select
              value={control}
              onChange={(e) => setControl(parseInt(e.target.value))}
            >
              {Array.from({ length: numQubits }, (_, i) => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
          </div>
        )}

        <div style={{ marginTop: "10px" }}>
          <button onClick={addGate}>Add Gate</button>
          <button onClick={clearCircuit} style={{ marginLeft: "5px" }}>
            Clear
          </button>
        </div>

        {/* Gate list */}
        <h4 style={{ marginTop: "20px" }}>Gates</h4>
        <table style={{ width: "100%", color: "white", fontSize: "14px" }}>
          <thead>
            <tr>
              <th>Gate</th>
              <th>Target</th>
              <th>Control</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {gates.map((g, i) => (
              <tr key={i}>
                <td>{g.name.toUpperCase()}</td>
                <td>{g.targets.join(",")}</td>
                <td>{g.controls ? g.controls.join(",") : "-"}</td>
                <td>
                  <button
                    style={{
                      background: "#ef4444",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      padding: "4px 8px",
                    }}
                    onClick={() => removeGate(i)}
                  >
                    X
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Circuit JSON */}
        <h4 style={{ marginTop: "20px" }}>Circuit JSON</h4>
        <textarea
          value={JSON.stringify(payload, null, 2)}
          readOnly
          style={{ width: "100%", height: "160px", marginTop: "5px" }}
        />

        <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
          <button onClick={runSim} disabled={loading}>
            {loading ? "Running..." : "Run"}
          </button>
          <button onClick={() => loadTemplate("bell")}>Bell</button>
          <button onClick={() => loadTemplate("ghz3")}>GHZ (3)</button>
          <button onClick={() => loadTemplate("plus")}>|+⟩</button>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="right">
        <h3>Results</h3>
        {!result && (
          <div className="small">No result yet. Add gates and click Run!</div>
        )}
        {result && (
          <>
            <div className="small">
              Global purity: {result.global.global_purity.toFixed(4)}
            </div>
            <div className="small">
              Entanglement hint: {result.global.entanglement_hint || "—"}
            </div>

            <div className="qubit-grid" style={{ marginTop: 12 }}>
              {result.qubits.map((q) => (
                <div className="card" key={q.index}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>Qubit {q.index}</div>
                    <div className="small">purity: {q.purity.toFixed(3)}</div>
                  </div>
                  <div style={{ height: 240 }}>
                    <BlochSphere
                      x={q.bloch.x}
                      y={q.bloch.y}
                      z={q.bloch.z}
                      purity={q.purity}
                    />
                  </div>
                  <div className="small">entropy: {q.entropy.toFixed(3)}</div>
                  <div className="small">
                    tags: {q.tags.join(", ") || "—"}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

