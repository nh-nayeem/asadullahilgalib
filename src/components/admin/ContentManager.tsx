"use client";

import { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiPlus, FiSave, FiX, FiChevronUp, FiChevronDown } from 'react-icons/fi';
import ImageUrlInput from './ImageUrlInput';

interface WorkItem {
  title: string;
  year: string;
  role: string;
  description: string;
  image: string;
  videoLink?: string;
  category?: string;
}

interface ArtworkItem {
  title: string;
  year: string;
  image: string;
  thumbnail: string;
  description?: string;
}

interface PhotoItem {
  title: string;
  image: string;
  imagethumb?: string;
}

interface VideoContentItem {
  title: string;
  year: string;
  videoId: string;
  videoLink: string;
}

interface PressItem {
  title: string;
  url: string;
  thumbnail?: string;
  publisher?: string;
  date?: string;
}

type ContentItem = WorkItem | ArtworkItem | PhotoItem | VideoContentItem | PressItem;

interface ContentManagerProps {
  onUpdate: (section: string, content: ContentItem[]) => void;
}

const sections = ['works', 'artworks', 'photographs', 'works-home', 'artworks-home', 'photographs-home', 'content-home', 'press-home'];

const workCategories = ['filmography', 'commercial-work', 'content'];

const workCategoryLabels: Record<string, string> = {
  filmography: 'Filmography',
  'commercial-work': 'Commercial Work',
  content: 'Content',
};

export default function ContentManager({ onUpdate }: ContentManagerProps) {
  const [selectedSection, setSelectedSection] = useState('');
  const [content, setContent] = useState<ContentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  // Picker opens on the Cloudinary folder matching the section, e.g. 'artworks-home' -> 'artworks'
  const sectionFolder = selectedSection.split('-')[0];
  const imageFolder = ['works', 'artworks', 'photographs'].includes(sectionFolder) ? sectionFolder : 'images';

  // Helper functions to determine content type
  const isWorkSection = (section: string) => section.includes('works');
  const isArtworkSection = (section: string) => section.includes('artworks');
  const isPhotoSection = (section: string) => section.includes('photographs');
  const isContentSection = (section: string) => section.includes('content');
  const isPressSection = (section: string) => section.includes('press');

  // Create new item based on section type
  const createNewItem = (): ContentItem => {
    if (isPressSection(selectedSection)) {
      return { title: '', url: '', thumbnail: '', publisher: '', date: '' } as PressItem;
    } else if (isContentSection(selectedSection)) {
      return {
        title: '',
        year: '',
        videoId: '',
        videoLink: ''
      } as VideoContentItem;
    } else if (isPhotoSection(selectedSection)) {
      return {
        title: '',
        image: '',
        imagethumb: ''
      } as PhotoItem;
    } else if (isArtworkSection(selectedSection)) {
      return {
        title: '',
        year: '',
        image: '',
        thumbnail: '',
        description: ''
      } as ArtworkItem;
    } else {
      return {
        title: '',
        year: '',
        role: '',
        description: '',
        image: '',
        videoLink: '',
        category: ''
      } as WorkItem;
    }
  };

  const [newItem, setNewItem] = useState<ContentItem>(createNewItem());

  // Reset new item when section changes
  useEffect(() => {
    setNewItem(createNewItem());
  }, [selectedSection]);

  useEffect(() => {
    if (selectedSection) {
      loadContent(selectedSection);
    }
  }, [selectedSection]);

  const loadContent = async (section: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/admin/content?section=${section}`);
      if (response.ok) {
        const data = await response.json();
        setContent(data.content || []);
      } else {
        setContent([]);
      }
    } catch (error) {
      console.error('Failed to load content:', error);
      setContent([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const response = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section: selectedSection, content }),
      });

      const data = await response.json();

      if (response.ok) {
        onUpdate(selectedSection, content);
        alert('Content saved successfully!');
      } else {
        if (data.gitError) {
          // Specific GitHub error
          alert(`${data.message}\n\nPlease check your GitHub environment variables:\n- GITHUB_TOKEN\n- GITHUB_REPO\n- GITHUB_BRANCH\n\nCheck Vercel logs for more details.`);
        } else {
          alert(`Failed to save content: ${data.error || 'Unknown error'}`);
        }
      }
    } catch (error) {
      console.error('Save error:', error);
      alert('Error saving content. Please check your connection and try again.');
    }
  };

  const handleEdit = (index: number) => {
    setEditingIndex(index);
  };

  const handleUpdateItem = (index: number, field: string, value: string) => {
    const updatedContent = [...content];
    updatedContent[index] = { ...updatedContent[index], [field]: value };
    setContent(updatedContent);
  };

  const handleDelete = (index: number) => {
    if (confirm('Are you sure you want to delete this item?')) {
      const updatedContent = content.filter((_, i) => i !== index);
      setContent(updatedContent);
    }
  };

  const handleAddItem = () => {
    // Validation based on content type
    let isValid = false;
    if (isPressSection(selectedSection)) {
      const pressItem = newItem as PressItem;
      isValid = !!pressItem.url;
    } else if (isContentSection(selectedSection)) {
      const contentItem = newItem as VideoContentItem;
      isValid = !!(contentItem.title && contentItem.year && contentItem.videoId && contentItem.videoLink);
    } else if (isPhotoSection(selectedSection)) {
      const photoItem = newItem as PhotoItem;
      isValid = !!(photoItem.title && photoItem.image);
    } else if (isArtworkSection(selectedSection)) {
      const artworkItem = newItem as ArtworkItem;
      isValid = !!(artworkItem.title && artworkItem.year && artworkItem.image && artworkItem.thumbnail);
    } else {
      const workItem = newItem as WorkItem;
      isValid = !!(workItem.title && workItem.year && workItem.role && workItem.description);
    }

    if (isValid) {
      setContent([...content, { ...newItem }]);
      setNewItem(createNewItem());
    }
  };

  const moveItemUp = (index: number) => {
    if (index === 0) return;
    const updatedContent = [...content];
    [updatedContent[index - 1], updatedContent[index]] = [updatedContent[index], updatedContent[index - 1]];
    setContent(updatedContent);
  };

  const moveItemDown = (index: number) => {
    if (index === content.length - 1) return;
    const updatedContent = [...content];
    [updatedContent[index], updatedContent[index + 1]] = [updatedContent[index + 1], updatedContent[index]];
    setContent(updatedContent);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <h3 className="text-lg font-semibold mb-4">Content Management</h3>
        
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Section
          </label>
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Choose a section...</option>
            {sections.map((section) => (
              <option key={section} value={section}>
                {section.includes('-home') 
                  ? `${section.split('-')[0].charAt(0).toUpperCase() + section.split('-')[0].slice(1)} Home`
                  : section.charAt(0).toUpperCase() + section.slice(1)
                }
              </option>
            ))}
          </select>
        </div>

        {selectedSection && (
          <>
            {/* Add New Form - Always Visible */}
            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
              <h4 className="font-semibold mb-4">Add New Content</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Common fields */}
                <input
                  type="text"
                  value={newItem.title}
                  onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                  placeholder="Title"
                />

                {isPressSection(selectedSection) && (
                  <>
                    <input
                      type="url"
                      value={(newItem as PressItem).url}
                      onChange={(e) => setNewItem({ ...newItem, url: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Press link"
                    />
                    <input
                      type="text"
                      value={(newItem as PressItem).publisher || ''}
                      onChange={(e) => setNewItem({ ...newItem, publisher: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Publisher"
                    />
                    <input
                      type="text"
                      value={(newItem as PressItem).date || ''}
                      onChange={(e) => setNewItem({ ...newItem, date: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Date (optional)"
                    />
                    <ImageUrlInput
                      value={(newItem as PressItem).thumbnail || ''}
                      onChange={(url) => setNewItem({ ...newItem, thumbnail: url })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Thumbnail URL (optional)"
                      defaultFolder={imageFolder}
                    />
                  </>
                )}
                
                {/* Conditional fields based on content type */}
                {isContentSection(selectedSection) && (
                  <>
                    <input
                      type="text"
                      value={(newItem as VideoContentItem).year}
                      onChange={(e) => setNewItem({ ...newItem, year: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Year"
                    />
                    <input
                      type="text"
                      value={(newItem as VideoContentItem).videoId}
                      onChange={(e) => setNewItem({ ...newItem, videoId: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Video ID"
                    />
                    <input
                      type="text"
                      value={(newItem as VideoContentItem).videoLink}
                      onChange={(e) => setNewItem({ ...newItem, videoLink: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Video Link"
                    />
                  </>
                )}
                
                {isPhotoSection(selectedSection) && (
                  <>
                    <ImageUrlInput
                      value={(newItem as PhotoItem).image}
                      onChange={(url) => setNewItem({ ...newItem, image: url })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Image URL"
                      defaultFolder={imageFolder}
                    />
                    <ImageUrlInput
                      value={(newItem as PhotoItem).imagethumb || ''}
                      onChange={(url) => setNewItem({ ...newItem, imagethumb: url })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Thumbnail URL"
                      defaultFolder={imageFolder}
                    />
                  </>
                )}
                
                {isArtworkSection(selectedSection) && (
                  <>
                    <input
                      type="text"
                      value={(newItem as ArtworkItem).year}
                      onChange={(e) => setNewItem({ ...newItem, year: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Year"
                    />
                    <ImageUrlInput
                      value={(newItem as ArtworkItem).image}
                      onChange={(url) => setNewItem({ ...newItem, image: url })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Image URL"
                      defaultFolder={imageFolder}
                    />
                    <ImageUrlInput
                      value={(newItem as ArtworkItem).thumbnail}
                      onChange={(url) => setNewItem({ ...newItem, thumbnail: url })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Thumbnail URL"
                      defaultFolder={imageFolder}
                    />
                    <textarea
                      value={(newItem as ArtworkItem).description || ''}
                      onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400 md:col-span-2"
                      placeholder="Description"
                      rows={3}
                    />
                  </>
                )}
                
                {isWorkSection(selectedSection) && !isArtworkSection(selectedSection) && !isPhotoSection(selectedSection) && !isContentSection(selectedSection) && (
                  <>
                    <input
                      type="text"
                      value={(newItem as WorkItem).year}
                      onChange={(e) => setNewItem({ ...newItem, year: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Year"
                    />
                    <input
                      type="text"
                      value={(newItem as WorkItem).role}
                      onChange={(e) => setNewItem({ ...newItem, role: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Role"
                    />
                    <ImageUrlInput
                      value={(newItem as WorkItem).image}
                      onChange={(url) => setNewItem({ ...newItem, image: url })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Image URL"
                      defaultFolder={imageFolder}
                    />
                    <input
                      type="text"
                      value={(newItem as WorkItem).videoLink || ''}
                      onChange={(e) => setNewItem({ ...newItem, videoLink: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                      placeholder="Video Link"
                    />
                    <select
                      value={(newItem as WorkItem).category || ''}
                      onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900"
                    >
                      <option value="">Select Category</option>
                      {workCategories.map(cat => (
                        <option key={cat} value={cat}>{workCategoryLabels[cat]}</option>
                      ))}
                    </select>
                    <textarea
                      value={(newItem as WorkItem).description}
                      onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400 md:col-span-2"
                      placeholder="Description"
                      rows={3}
                    />
                  </>
                )}
              </div>
              
              <div className="md:col-span-2 flex justify-end">
                <button
                  onClick={handleAddItem}
                  className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors"
                >
                  Add Content
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center mb-4">
              <h4 className="font-medium">
                {selectedSection.includes('-home') 
                  ? `${selectedSection.split('-')[0].charAt(0).toUpperCase() + selectedSection.split('-')[0].slice(1)} Home`
                  : selectedSection.charAt(0).toUpperCase() + selectedSection.slice(1)
                } Content
              </h4>
              <button
                onClick={handleSave}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors flex items-center"
              >
                <FiSave className="mr-2" />
                Save Changes
              </button>
            </div>

            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading content...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {content.map((item, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    {editingIndex === index ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => handleUpdateItem(index, 'title', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                          placeholder="Title"
                        />

                        {isPressSection(selectedSection) && (
                          <>
                            <input
                              type="url"
                              value={(item as PressItem).url}
                              onChange={(e) => handleUpdateItem(index, 'url', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Press link"
                            />
                            <input
                              type="text"
                              value={(item as PressItem).publisher || ''}
                              onChange={(e) => handleUpdateItem(index, 'publisher', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Publisher"
                            />
                            <input
                              type="text"
                              value={(item as PressItem).date || ''}
                              onChange={(e) => handleUpdateItem(index, 'date', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Date (optional)"
                            />
                            <ImageUrlInput
                              value={(item as PressItem).thumbnail || ''}
                              onChange={(url) => handleUpdateItem(index, 'thumbnail', url)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Thumbnail URL"
                              defaultFolder={imageFolder}
                            />
                          </>
                        )}
                        
                        {/* Conditional fields for editing based on content type */}
                        {isContentSection(selectedSection) && (
                          <>
                            <input
                              type="text"
                              value={(item as VideoContentItem).year}
                              onChange={(e) => handleUpdateItem(index, 'year', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Year"
                            />
                            <input
                              type="text"
                              value={(item as VideoContentItem).videoId}
                              onChange={(e) => handleUpdateItem(index, 'videoId', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Video ID"
                            />
                            <input
                              type="text"
                              value={(item as VideoContentItem).videoLink}
                              onChange={(e) => handleUpdateItem(index, 'videoLink', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Video Link"
                            />
                          </>
                        )}
                        
                        {isPhotoSection(selectedSection) && (
                          <>
                            <ImageUrlInput
                              value={(item as PhotoItem).image}
                              onChange={(url) => handleUpdateItem(index, 'image', url)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Image URL"
                              defaultFolder={imageFolder}
                            />
                            <ImageUrlInput
                              value={(item as PhotoItem).imagethumb || ''}
                              onChange={(url) => handleUpdateItem(index, 'imagethumb', url)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Thumbnail URL"
                              defaultFolder={imageFolder}
                            />
                          </>
                        )}
                        
                        {isArtworkSection(selectedSection) && (
                          <>
                            <input
                              type="text"
                              value={(item as ArtworkItem).year}
                              onChange={(e) => handleUpdateItem(index, 'year', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Year"
                            />
                            <ImageUrlInput
                              value={(item as ArtworkItem).image}
                              onChange={(url) => handleUpdateItem(index, 'image', url)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Image URL"
                              defaultFolder={imageFolder}
                            />
                            <ImageUrlInput
                              value={(item as ArtworkItem).thumbnail}
                              onChange={(url) => handleUpdateItem(index, 'thumbnail', url)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Thumbnail URL"
                              defaultFolder={imageFolder}
                            />
                            <textarea
                              value={(item as ArtworkItem).description || ''}
                              onChange={(e) => handleUpdateItem(index, 'description', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400 md:col-span-2"
                              placeholder="Description"
                              rows={3}
                            />
                          </>
                        )}
                        
                        {isWorkSection(selectedSection) && !isArtworkSection(selectedSection) && !isPhotoSection(selectedSection) && !isContentSection(selectedSection) && (
                          <>
                            <input
                              type="text"
                              value={(item as WorkItem).year}
                              onChange={(e) => handleUpdateItem(index, 'year', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Year"
                            />
                            <input
                              type="text"
                              value={(item as WorkItem).role}
                              onChange={(e) => handleUpdateItem(index, 'role', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Role"
                            />
                            <ImageUrlInput
                              value={(item as WorkItem).image}
                              onChange={(url) => handleUpdateItem(index, 'image', url)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Image URL"
                              defaultFolder={imageFolder}
                            />
                            <input
                              type="text"
                              value={(item as WorkItem).videoLink || ''}
                              onChange={(e) => handleUpdateItem(index, 'videoLink', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400"
                              placeholder="Video Link"
                            />
                            <select
                              value={(item as WorkItem).category || ''}
                              onChange={(e) => handleUpdateItem(index, 'category', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900"
                            >
                              <option value="">Select Category</option>
                              {workCategories.map(cat => (
                                  <option key={cat} value={cat}>{workCategoryLabels[cat]}</option>
                              ))}
                            </select>
                            <textarea
                              value={(item as WorkItem).description}
                              onChange={(e) => handleUpdateItem(index, 'description', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-400 md:col-span-2"
                              placeholder="Description"
                              rows={3}
                            />
                          </>
                        )}
                        
                        <div className="md:col-span-2 flex justify-end space-x-2">
                          <button
                            onClick={() => setEditingIndex(null)}
                            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
                          >
                            <FiX className="mr-2" />
                            Cancel
                          </button>
                          <button
                            onClick={() => setEditingIndex(null)}
                            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors"
                          >
                            <FiSave className="mr-2" />
                            Done
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-between items-start">
                        <div className="flex items-start space-x-3 flex-1">
                          <div className="flex flex-col space-y-1">
                            <button
                              onClick={() => moveItemUp(index)}
                              disabled={index === 0}
                              className={`p-1 rounded ${index === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
                              title="Move up"
                            >
                              <FiChevronUp size={16} />
                            </button>
                            <button
                              onClick={() => moveItemDown(index)}
                              disabled={index === content.length - 1}
                              className={`p-1 rounded ${index === content.length - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
                              title="Move down"
                            >
                              <FiChevronDown size={16} />
                            </button>
                          </div>
                          <div className="flex-1">
                            <h5 className="font-semibold text-gray-700">{item.title}</h5>
                            <p className="text-sm text-gray-600">
                              {isPressSection(selectedSection) && `${(item as PressItem).publisher || 'Press'}${(item as PressItem).date ? ` • ${(item as PressItem).date}` : ''}`}
                              {isContentSection(selectedSection) && `${(item as VideoContentItem).year}`}
                              {isPhotoSection(selectedSection) && ''}
                              {isArtworkSection(selectedSection) && `${(item as ArtworkItem).year}`}
                              {isWorkSection(selectedSection) && !isArtworkSection(selectedSection) && !isPhotoSection(selectedSection) && !isContentSection(selectedSection) &&
                                `${(item as WorkItem).year} • ${(item as WorkItem).role} • ${(item as WorkItem).category || ''}`
                              }
                            </p>
                            {((item as ArtworkItem).description || (item as WorkItem).description) && (
                              <p className="text-sm text-gray-700 mt-1">
                                {(item as ArtworkItem).description || (item as WorkItem).description}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(index)}
                            className="text-blue-500 hover:text-blue-700"
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            onClick={() => handleDelete(index)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {content.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No content found. Click "Add New" to create content.
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
