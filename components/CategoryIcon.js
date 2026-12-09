const paths = {
  Furniture: (
    <>
      <path d="M4 13V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4" />
      <path d="M3 13h18v5H3zM5 18v3m14-3v3M7 10h10" />
    </>
  ),
  Electronics: (
    <>
      <rect x="3" y="4" width="18" height="13" rx="2" />
      <path d="M8 21h8m-4-4v4" />
    </>
  ),
  Appliances: (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="2" />
      <path d="M9 7h6m-6 4h6" />
    </>
  ),
  Bedroom: (
    <>
      <path d="M3 12V6m18 6V6M3 12h18v7H3zM6 12V9h5a3 3 0 0 1 3 3M5 19v2m14-2v2" />
    </>
  ),
  Kitchen: (
    <>
      <path d="M7 3v8m4-8v8m-6 0h8v3l-1 7H6l-1-7zM18 3v18m0-18c2 2 2 5 0 7" />
    </>
  ),
  'Study Essentials': (
    <>
      <path d="M5 3h15v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 0v18m0-13h15" />
    </>
  ),
  'Free Items': (
    <>
      <path d="M3 10h18v11H3zM2 7h20v4H2zM12 7v14M12 7H7.5a2.5 2.5 0 1 1 2.4-3.2L12 7Zm0 0h4.5a2.5 2.5 0 1 0-2.4-3.2L12 7Z" />
    </>
  ),
};

export default function CategoryIcon({ name }) {
  return (
    <svg
      aria-hidden="true"
      className="category-icon"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  );
}
