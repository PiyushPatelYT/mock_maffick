export default function HeraldicDivider() {
  return (
    <div
      aria-hidden="true"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        marginBlock: '0.5rem',
        width: 'min(100%, 420px)',
      }}
    >
      <span
        style={{
          flex: 1,
          height: '1px',
          background: 'linear-gradient(90deg, transparent, rgba(201,162,39,0.75))',
        }}
      />
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2L14.6 8.5L21 9.2L16 13.7L17.5 20.5L12 16.8L6.5 20.5L8 13.7L3 9.2L9.4 8.5L12 2Z"
          stroke="#C9A227"
          strokeWidth="1.4"
          fill="rgba(201,162,39,0.18)"
        />
      </svg>
      <span
        style={{
          flex: 1,
          height: '1px',
          background: 'linear-gradient(90deg, rgba(201,162,39,0.75), transparent)',
        }}
      />
    </div>
  );
}
