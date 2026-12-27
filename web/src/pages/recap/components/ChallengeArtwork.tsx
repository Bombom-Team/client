import styled from '@emotion/styled';

const ChallengeArtwork = () => (
  <Artwork viewBox="0 0 264 162" aria-hidden="true">
    <ellipse cx="132" cy="147" rx="86" ry="7" fill="#eee8da" />
    <path
      d="M35 47Q36 63 49 64Q36 65 35 81Q34 65 21 64Q34 63 35 47M223 96Q224 106 233 107Q224 108 223 118Q222 108 213 107Q222 106 223 96"
      fill="var(--accent)"
    />
    <path
      d="M216 24Q217 36 227 37Q217 38 216 50Q215 38 205 37Q215 36 216 24M51 27L53 33L59 35L53 37L51 43L49 37L43 35L49 33Z"
      fill="currentColor"
    />
    <g transform="rotate(-6 132 90)">
      <path d="M56 64L125 16Q132 11 139 16L208 64V140H56Z" fill="#6e93ba" />
      <g transform="rotate(12 132 86)">
        <rect
          x="73"
          y="21"
          width="118"
          height="107"
          rx="4"
          fill="#fff5db"
          stroke="#d8c6a7"
        />
        <rect
          x="78"
          y="26"
          width="108"
          height="97"
          rx="2"
          fill="none"
          stroke="#e3b88e"
        />
        <text
          x="132"
          y="44"
          fill="#bc480b"
          fontFamily="Arial, sans-serif"
          fontSize="9"
          textAnchor="middle"
          fontWeight="900"
          letterSpacing="1.5"
        >
          BOMBOM POST
        </text>
        <path
          d="M100 56H164M100 63H153M100 70H160"
          stroke="#d7bd9b"
          strokeWidth="2"
        />
      </g>
      <path
        d="M56 63L132 106L208 63V137Q208 144 201 144H63Q56 144 56 137Z"
        fill="#a9c6e5"
      />
      <path
        d="M57 140L126 93Q132 89 138 93L207 140Q206 144 201 144H63Q58 144 57 140"
        fill="#d1e3f6"
        stroke="#86a9ce"
      />
      <circle cx="132" cy="100" r="21" fill="#da4600" />
      <circle cx="132" cy="98" r="20" fill="var(--accent)" />
      <circle cx="132" cy="98" r="16" stroke="#ffb472" fill="none" />
      <text
        x="132"
        y="106"
        textAnchor="middle"
        fill="#fff9eb"
        fontFamily="Arial, sans-serif"
        fontStyle="italic"
        fontWeight="900"
        fontSize="22"
      >
        B
      </text>
    </g>
  </Artwork>
);

export default ChallengeArtwork;

const Artwork = styled.svg`
  width: min(100%, 264px);
  height: auto;
`;
