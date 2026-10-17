"use client";

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiImage, FiRefreshCw, FiX, FiCheck } from 'react-icons/fi';

const folders = ['works', 'artworks', 'photographs', 'images', 'logos'];

interface MediaFile {
  name: string;
  url: string;
  thumbnailUrl: string;
}

// Shared across every picker on the page so switching fields doesn't refetch
const folderCache = new Map<string, MediaFile[]>();

interface ImageUrlInputProps {
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  className?: string;
  defaultFolder?: string;
}

export default function ImageUrlInput({ value, onChange, placeholder, className = '', defaultFolder = 'artworks' }: ImageUrlInputProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex gap-2 min-w-0">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${className} flex-1 min-w-0`}
        placeholder={placeholder}
      />
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="shrink-0 px-3 border border-gray-300 rounded bg-white text-gray-600 hover:bg-gray-50 hover:text-blue-600"
        title="Choose from Cloudinary"
        aria-label="Choose image from Cloudinary"
      >
        <FiImage />
      </button>
      {isOpen && (
        <ImagePickerModal
          currentUrl={value}
          defaultFolder={defaultFolder}
          onClose={() => setIsOpen(false)}
          onSelect={(url) => {
            onChange(url);
            setIsOpen(false);
          }}
        />
      )}
    </div>
  );
}

interface ImagePickerModalProps {
  currentUrl: string;
  defaultFolder: string;
  onClose: () => void;
  onSelect: (url: string) => void;
}

function ImagePickerModal({ currentUrl, defaultFolder, onClose, onSelect }: ImagePickerModalProps) {
  // Open on the folder of the current image when it is already a Cloudinary URL
  const currentFolder = folders.find(folder => currentUrl.includes(`/upload/`) && currentUrl.includes(`/${folder}/`));
  const [folder, setFolder] = useState(currentFolder || defaultFolder);
  const [files, setFiles] = useState<MediaFile[]>(folderCache.get(folder) || []);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const loadFiles = async (target: string, force = false) => {
    const cached = folderCache.get(target);
    if (cached && !force) {
      setFiles(cached);
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/media/files?folder=${target}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to load images');
      folderCache.set(target, data.files || []);
      setFiles(data.files || []);
    } catch (err) {
      setFiles([]);
      setError(err instanceof Error ? err.message : 'Failed to load images');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFiles(folder);
  }, [folder]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const visibleFiles = files.filter(file => file.name.toLowerCase().includes(search.trim().toLowerCase()));

  // Portal to body so transformed/overflow-hidden ancestors can't clip the overlay
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Choose an image"
      >
        <div className="flex items-center justify-between border-b p-4">
          <h3 className="text-lg font-semibold text-gray-900">Choose an image</h3>
          <button type="button" onClick={onClose} className="p-2 rounded text-gray-500 hover:bg-gray-100" aria-label="Close">
            <FiX />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b p-4">
          {folders.map(name => (
            <button
              key={name}
              type="button"
              onClick={() => setFolder(name)}
              className={`px-3 py-1.5 rounded-full text-sm capitalize ${folder === name ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              {name}
            </button>
          ))}
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ml-auto px-3 py-1.5 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400 text-sm"
            placeholder="Search by name..."
          />
          <button
            type="button"
            onClick={() => loadFiles(folder, true)}
            disabled={isLoading}
            className="p-2 rounded text-gray-500 hover:bg-gray-100"
            title="Refresh"
          >
            <FiRefreshCw className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>

        <div className="overflow-y-auto p-4">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Loading images...</p>
            </div>
          ) : error ? (
            <p className="text-center py-12 text-red-600">{error}</p>
          ) : visibleFiles.length === 0 ? (
            <p className="text-center py-12 text-gray-500">No images found in this folder.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {visibleFiles.map(file => {
                const isSelected = file.url === currentUrl;
                return (
                  <button
                    key={file.url}
                    type="button"
                    onClick={() => onSelect(file.url)}
                    className={`group relative text-left border rounded-lg overflow-hidden hover:ring-2 hover:ring-blue-500 ${isSelected ? 'ring-2 ring-blue-600' : ''}`}
                  >
                    <img src={file.thumbnailUrl} alt={file.name} className="w-full h-28 object-cover bg-gray-100" loading="lazy" />
                    <p className="px-2 py-1.5 text-xs text-gray-700 truncate" title={file.name}>{file.name}</p>
                    {isSelected && (
                      <span className="absolute top-2 right-2 bg-blue-600 text-white rounded-full p-1">
                        <FiCheck size={12} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
