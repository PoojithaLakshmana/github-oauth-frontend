export default function Home() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: "36px", fontWeight: "bold" }}>
          GitHub OAuth App
        </h1>

        <p style={{ marginTop: "10px", fontSize: "16px" }}>
          Connect your GitHub account and view your repositories
        </p>

        <a href="/login">
          <button
            style={{
              marginTop: "20px",
              padding: "12px 24px",
              fontSize: "16px",
              cursor: "pointer",
            }}
          >
            Login with GitHub
          </button>
        </a>
      </div>
    </main>
  );
}
