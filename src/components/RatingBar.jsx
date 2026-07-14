// src/components/RatingBar.jsx
// The signature motif: the Codeforces rating spectrum (gray -> red) rendered
// as a thin gradient bar. Used as dividers, underlines, and progress accents.

export default function RatingBar({ className = "h-[3px]" }) {
  return (
    <div
      className={`w-full rounded-full ${className}`}
      style={{
        background:
          "linear-gradient(90deg, #808080 0%, #008000 16%, #03A89E 32%, #4169E1 48%, #AA00AA 64%, #FF8C00 82%, #FF3030 100%)",
      }}
    />
  );
}