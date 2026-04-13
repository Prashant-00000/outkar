import React, { useState } from 'react';
import api from '../../services/api';
import { UploadCloud, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const ImageUpload = ({ endpoint = '/upload/photo', title = 'Upload Image', onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    
    const formData = new FormData();
    const fieldName = endpoint.includes('id-proof') ? 'idProof' : 'photo';
    formData.append(fieldName, file);

    try {
      const res = await api.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success(res.data.message || 'File uploaded successfully!', { icon: '✅' });
      setFile(null);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to upload photo.', { icon: '❌' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card-industrial border-2 border-stone-200 p-4">
      <h3 className="font-bold text-sm text-darkBase uppercase mb-3 flex items-center gap-2">
        <UploadCloud size={16} /> {title}
      </h3>
      <div className="flex flex-col gap-3">
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleFileChange}
          className="block w-full text-sm text-stone-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-stone-200 file:text-darkBase
            hover:file:bg-stone-300 transition-colors file:cursor-pointer cursor-pointer"
        />
        {file && (
          <button 
            onClick={handleUpload} 
            disabled={loading}
            className="btn-primary py-2 px-4 shadow-solid-sm text-sm"
          >
            {loading ? 'Uploading...' : 'Confirm Upload'}
          </button>
        )}
      </div>
    </div>
  );
};

export default ImageUpload;
