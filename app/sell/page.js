'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { categories, universities } from '../../components/marketplaceOptions';
import RequireLogin from '../../components/RequireLogin';

function SellForm() {
  const [submitted, setSubmitted] = useState(false);
  const [files, setFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadedImages, setUploadedImages] = useState([]);
  const [createdPost, setCreatedPost] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInput = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setUploadError('');
    const form = event.currentTarget;
    if (!files.length) {
      setUploadError('Add one main photo to your listing.');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData(form);
      const data = new FormData();
      data.set('image', files[0]);
      data.set('caption', String(formData.get('caption') || ''));
      data.set('delivery', String(formData.get('delivery') || ''));
      data.set('category', String(formData.get('category') || ''));
      const response = await fetch('/api/posts', { method: 'POST', body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not publish listing.');
      setUploadedImages([{ url: result.post.image, publicId: String(result.post.id) }]);
      setCreatedPost(result.post);
      setSubmitted(true);
    } catch (error) {
      setUploadError(error.message || 'Photo upload failed.');
    } finally {
      setIsUploading(false);
    }
  }

  function handleFilesChange(event) {
    applyFiles(Array.from(event.target.files || []));
  }

  function applyFiles(selected) {
    setFiles(selected.slice(0, 5));
    setUploadedImages([]);
    setUploadError(selected.length > 5 ? 'You can add up to five photos.' : '');
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    applyFiles(Array.from(event.dataTransfer.files || []));
  }

  return (
    <main className="form-page">
      <div className="form-aside sell-aside">
        <p className="eyebrow">MAKE ROOM FOR WHAT'S NEXT</p>
        <h1>Someone nearby<br/><span>needs your old favorite.</span></h1>
        <p>List your dorm essentials in a few quick steps and find them a new home on campus.</p>
        <div className="sell-steps"><span>01 <b>Share the details</b></span><span>02 <b>Meet a neighbor</b></span><span>03 <b>Pass it on</b></span></div>
        <Link href="/browse" className="text-link">See what students are listing <span>↗</span></Link>
      </div>
      <section className="form-card">
        {submitted ? <div className="success-state"><span className="success-icon">✓</span><p className="eyebrow">LISTING PUBLISHED</p><h2>It's out there.</h2><p>Your post was saved to Neon and its photo is on Cloudinary.</p><div className="uploaded-preview-grid">{uploadedImages.map((image) => <img alt="Uploaded listing photo" key={image.publicId} src={image.url}/>)}</div><Link className="button button-green" href="/browse">View marketplace</Link><button className="text-button" onClick={() => { setSubmitted(false); setCreatedPost(null); setUploadedImages([]); setFiles([]); }}>Create another listing</button></div> : <>
          <div className="form-card-heading"><div><p className="eyebrow">NEW LISTING</p><h2>Tell us about your item</h2></div><span className="step-count">01 <i>/ 02</i></span></div>
          <form className="listing-form" onSubmit={handleSubmit}>
            <div className={`upload-zone${isDragging ? ' is-dragging' : ''}`} onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setIsDragging(false); }} onDrop={handleDrop}>
              <input accept="image/jpeg,image/png,image/webp,image/avif" aria-label="Choose listing photo" onChange={handleFilesChange} ref={fileInput} type="file"/>
              {files.length ? <div className="local-preview-grid">{files.map((file) => <img alt={file.name} key={`${file.name}-${file.lastModified}`} src={URL.createObjectURL(file)}/>)}</div> : <span className="upload-plus">+</span>}
              <strong>{files.length ? 'Main photo selected' : 'Add a main photo'}</strong><small>{files.length ? files[0].name : 'Drag a photo here or browse files'}</small><em>JPG, PNG, WebP, or AVIF · up to 10 MB</em>
            </div>
            <label>Caption<input maxLength="100" name="caption" placeholder="e.g. Cozy desk lamp, great condition" required/></label>
            <div className="field-pair"><label>Category<select defaultValue="" name="category" required><option disabled value="">Choose a category</option>{categories.map((category) => <option key={category.name}>{category.name}</option>)}</select></label><label>Delivery<select defaultValue="" name="delivery" required><option disabled value="">Choose delivery</option><option>Campus pickup</option><option>Local delivery</option><option>Campus pickup and local delivery</option></select></label></div>
            {uploadError && <p className="register-error" role="alert">{uploadError}</p>}
            <button className="button button-green form-submit" disabled={isUploading} type="submit">{isUploading ? 'Publishing listing…' : 'Publish listing'} <span>↗</span></button>
            <p className="form-footnote">Your post will be added to the marketplace.</p>
          </form>
        </>}
      </section>
    </main>
  );
}

export default function SellPage() {
  return <RequireLogin><SellForm /></RequireLogin>;
}
