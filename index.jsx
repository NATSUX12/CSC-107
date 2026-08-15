import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Button,
  Grid,
  Paper,
} from "@mui/material";
import { Brightness7, Brightness4 } from "@mui/icons-material";

function App() {
  const [mode, setMode] = useState("light");
  const [showDemo, setShowDemo] = useState(false);
  const [parsed, setParsed] = useState(null);
  const [displayFormat, setDisplayFormat] = useState("seconds");
  const theme = createTheme({ palette: { mode } });

  function handleFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      const lines = text.split(/\r?\n/).filter(Boolean);
      const headers = lines[0].split(",").map((h) => h.trim());
      const rows = lines.slice(1, 11).map((r) => r.split(",").map((c) => c.trim()));
      setParsed({ headers, rows });
    };
    reader.readAsText(file);
  }

  // Convert a duration string (mm:ss or hh:mm:ss) to total seconds (number)
  function durationToSeconds(input) {
    if (!input || typeof input !== "string") return null;
    if (!input.includes(":")) {
      const n = Number(input);
      return Number.isFinite(n) ? n : null;
    }
    const parts = input.split(":").map((p) => Number(p));
    if (parts.some((p) => Number.isNaN(p))) return null;
    // support mm:ss or hh:mm:ss
    let seconds = 0;
    for (let i = 0; i < parts.length; i++) {
      seconds = seconds * 60 + parts[i];
    }
    return seconds;
  }

  function convertPlayLength() {
    if (!parsed) return;
    const idx = parsed.headers.findIndex((h) => h.toLowerCase() === "play_length");
    if (idx === -1) return;
    const newRows = parsed.rows.map((row) => {
      const cell = row[idx] || "";
      const secs = durationToSeconds(cell);
      const newRow = [...row];
      newRow[idx] = secs !== null ? String(secs) : cell;
      return newRow;
    });
    setParsed({ headers: parsed.headers, rows: newRows });
  }

  // Format seconds to mm:ss or hh:mm:ss
  function secondsToHms(total) {
    const n = Number(total);
    if (!Number.isFinite(n) || Number.isNaN(n)) return null;
    const sec = Math.floor(n % 60);
    const mins = Math.floor((n / 60) % 60);
    const hrs = Math.floor(n / 3600);
    const pad = (v) => String(v).padStart(2, "0");
    if (hrs > 0) return `${hrs}:${pad(mins)}:${pad(sec)}`;
    return `${mins}:${pad(sec)}`;
  }

  // Format a cell for display based on header and current displayFormat
  function formatCell(value, header) {
    if (!header) return value;
    if (header.toLowerCase() === "play_length") {
      if (displayFormat === "seconds") return value;
      // mm:ss display requested
      // if value already contains ':', return as-is
      if (String(value).includes(":")) return value;
      // try to parse numeric seconds
      const n = Number(value);
      if (Number.isFinite(n)) return secondsToHms(n);
      return value;
    }
    return value;
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <AppBar position="static" color="default" elevation={0}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Ritsu
          </Typography>

          <Button color="inherit">Features</Button>
          <Button color="inherit">Docs</Button>
          <Button
            color="inherit"
            startIcon={mode === "light" ? <Brightness4 /> : <Brightness7 />}
            onClick={() => setMode((prev) => (prev === "light" ? "dark" : "light"))}
          >
            {mode === "light" ? "Dark" : "Light"}
          </Button>
        </Toolbar>
      </AppBar>

      <Box component="main">
        <Container sx={{ py: 8 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h2" component="h1" gutterBottom>
                Ritsu — Your rhythm game companion
              </Typography>
              <Typography variant="h6" color="text.secondary" paragraph>
                Import scores, visualize accuracy, track progress over time, and compare with friends. Fast, lightweight, and focused on helping you improve.
              </Typography>

              <Button variant="contained" size="large" sx={{ mr: 2 }}>
                Import scores
              </Button>
              <Button variant="outlined" size="large" onClick={() => setShowDemo(true)}>
                View demo
              </Button>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper elevation={3} sx={{ p: 4, textAlign: "center" }}>
                <img
                  src="assets/preview.svg"
                  alt="preview"
                  style={{ maxWidth: "100%", borderRadius: 8 }}
                />
              </Paper>
            </Grid>
          </Grid>
        </Container>

        <Container sx={{ py: 6 }}>
          <Grid container spacing={4}>
            {[
              { title: "Performance Insights", desc: "Heatmaps, accuracy breakdowns, and play history." },
              { title: "Leaderboards", desc: "Compare scores with friends and global rankings." },
              { title: "Easy Imports", desc: "CSV/JSON score imports and automatic parsing." },
            ].map((f, i) => (
              <Grid item xs={12} md={4} key={i}>
                <Paper sx={{ p: 3 }} elevation={1}>
                  <Typography variant="h6">{f.title}</Typography>
                  <Typography color="text.secondary">{f.desc}</Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
        {showDemo && (
          <Container sx={{ py: 4 }}>
            <Paper sx={{ p: 3 }} elevation={2}>
              <Typography variant="h5" gutterBottom>
                Demo — Import a sample CSV
              </Typography>
              <Typography color="text.secondary" paragraph>
                Download a sample CSV or upload your own. Expected columns: date,song,chart,player,score,accuracy,play_length (seconds)
              </Typography>

              <Button variant="outlined" component="a" href="assets/sample.csv" download sx={{ mr: 2, mb: 2 }}>
                Download sample CSV
              </Button>

              <input type="file" accept=".csv" onChange={handleFile} />

              {parsed && (
                <>
                  {/* show convert button if play_length exists and any value contains a colon */}
                  {(() => {
                    const idx = parsed.headers.findIndex((h) => h.toLowerCase() === "play_length");
                    const hasPlayLength = idx !== -1;
                    const needsConvert = hasPlayLength && parsed.rows.some((r) => (r[idx] || "").includes(":"));

                    return (
                      <Box sx={{ mt: 2 }}>
                        {needsConvert && (
                          <Button variant="contained" onClick={convertPlayLength} sx={{ mr: 2 }}>
                            Convert mm:ss → seconds
                          </Button>
                        )}

                        {hasPlayLength && (
                          <Button
                            variant="outlined"
                            onClick={() => setDisplayFormat((p) => (p === "seconds" ? "mmss" : "seconds"))}
                            sx={{ mr: 2 }}
                          >
                            {displayFormat === "seconds" ? "Show mm:ss" : "Show seconds"}
                          </Button>
                        )}

                        <Button variant="text" onClick={() => setParsed(null)}>Clear preview</Button>
                      </Box>
                    );
                  })()}

                  <Box sx={{ mt: 2, overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                      <thead>
                        <tr>
                          {parsed.headers.map((h, i) => (
                            <th key={i} style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb", padding: 8 }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {parsed.rows.map((r, ri) => (
                          <tr key={ri}>
                            {r.map((c, ci) => (
                              <td key={ci} style={{ padding: 8, borderBottom: "1px solid #f3f4f6" }}>{formatCell(c, parsed.headers[ci])}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Box>
                </>
              )}

              <Box sx={{ mt: 2 }}>
                <Button onClick={() => { setShowDemo(false); setParsed(null); }} variant="text">
                  Close demo
                </Button>
              </Box>
            </Paper>
          </Container>
        )}

      </Box>

      <Box component="footer" sx={{ py: 4, textAlign: "center" }}>
        <Typography variant="body2" color="text.secondary">
          © {new Date().getFullYear()} Ritsu — Built with Material UI
        </Typography>
      </Box>
    </ThemeProvider>
  );
}

const root = document.getElementById("root");
createRoot(root).render(<App />);
