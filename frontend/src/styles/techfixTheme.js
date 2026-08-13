// styles/techfixTheme.js
import { createTheme } from "@mui/material/styles";

export const T = {
  bg:      "#06101a",
  sidebar: "#091522",
  paper:   "#0c1c2c",
  card:    "#0f1e30",
  border:  "#1a3050",
  accent:  "#e65100",    // TechFix orange
  gold:    "#d4921a",
  blue:    "#2878c8",
  green:   "#1d9468",
  red:     "#b83838",
  purple:  "#7848c8",
  text:    "#ddd0b8",
  muted:   "#486070",
};

export const techfixTheme = createTheme({
  palette: {
    mode: "dark",
    background: { default: T.bg, paper: T.paper },
    primary:    { main: T.accent },
    secondary:  { main: T.blue },
    success:    { main: T.green },
    error:      { main: T.red },
    warning:    { main: T.gold },
    text: {
      primary:   T.text,
      secondary: T.muted,
    },
  },
  typography: {
    fontFamily: "'DM Sans', sans-serif",
    h4: { fontFamily: "'Fraunces', serif", fontWeight: 900 },
    h5: { fontFamily: "'Fraunces', serif", fontWeight: 700 },
    h6: { fontFamily: "'Fraunces', serif", fontWeight: 700 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backgroundColor: T.paper,
          border: `1px solid ${T.border}`,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: T.paper,
          backgroundImage: "none",
          border: `1px solid ${T.border}`,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: T.border + "40", color: T.text },
        head: { color: "#fff", fontWeight: 700, letterSpacing: "0.05em" },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          "&:hover": { backgroundColor: T.border + "20" },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, fontSize: 11 },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            "& fieldset": { borderColor: T.border },
            "&:hover fieldset": { borderColor: T.accent + "60" },
            "&.Mui-focused fieldset": { borderColor: T.accent },
          },
          "& .MuiInputLabel-root": { color: T.muted },
          "& input": { color: T.text },
          "& textarea": { color: T.text },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: { color: T.text },
        icon: { color: T.muted },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 9, fontWeight: 600, textTransform: "none" },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: { backgroundImage: "none", backgroundColor: T.sidebar, borderBottom: `1px solid ${T.border}` },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: { backgroundColor: T.sidebar, backgroundImage: "none", borderRight: `1px solid ${T.border}` },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { backgroundColor: T.paper, backgroundImage: "none", border: `1px solid ${T.border}` },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: { borderColor: T.border },
      },
    },
    MuiBottomNavigation: {
      styleOverrides: {
        root: { backgroundColor: T.sidebar, borderTop: `1px solid ${T.border}` },
      },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: {
          color: T.muted,
          "&.Mui-selected": { color: T.accent },
        },
      },
    },
  },
});
