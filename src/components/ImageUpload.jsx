import React, { useRef, useState } from 'react';

export default function ImageUpload({ selectedImage, setSelectedImage }) {
  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleBoxClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div 
      style={{
        border: '2px dashed var(--glass-border)',
        borderRadius: '12px',
        padding: '2rem',
        textAlign: 'center',
        cursor: 'pointer',
        background: 'rgba(0,0,0,0.2)',
        marginTop: '1rem',
        transition: 'all 0.3s'
      }}
      onClick={handleBoxClick}
    >
      <input 
        type="file" 
        accept="image/*" 
        style={{ display: 'none' }} 
        ref={fileInputRef}
        onChange={handleFileChange}
      />
      
      {previewUrl ? (
        <img 
          src={previewUrl} 
          alt="Preview" 
          style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }} 
        />
      ) : (
        <div style={{ color: 'var(--text-muted)' }}>
          <p style={{ margin: 0, fontSize: '1.2rem' }}>📸 Click to browse</p>
          <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>Upload a photo of your food</p>
        </div>
      )}
    </div>
  );
}
