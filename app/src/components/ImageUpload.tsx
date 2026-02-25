import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { X, Image as ImageIcon } from 'lucide-react';

interface ImageUploadProps {
  onImageUpload: (imageUrl: string) => void;
  onImagesUpload?: (imageUrls: string[]) => void;
  currentImages?: string[];
  label?: string;
  maxImages?: number;
  aspectRatio?: string;
}

export function ImageUpload({ 
  onImageUpload, 
  onImagesUpload,
  currentImages = [], 
  label = 'Subir imagen',
  maxImages = 1,
  aspectRatio = '2:3'
}: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (file: File | null) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona una imagen válida');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('La imagen debe ser menor a 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      onImageUpload(result);
    };
    reader.readAsDataURL(file);
  };

  const handleMultipleFiles = (files: FileList | null) => {
    if (!files) return;

    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      alert('Por favor selecciona imágenes válidas');
      return;
    }

    const remainingSlots = maxImages - currentImages.length;
    const filesToProcess = imageFiles.slice(0, remainingSlots);

    const promises = filesToProcess.map(file => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(promises).then(images => {
      if (onImagesUpload) {
        onImagesUpload([...currentImages, ...images].slice(0, maxImages));
      } else {
        images.forEach(img => onImageUpload(img));
      }
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (maxImages > 1) {
      handleMultipleFiles(e.dataTransfer.files);
    } else {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const removeImage = (index: number) => {
    const newImages = currentImages.filter((_, i) => i !== index);
    if (onImagesUpload) {
      onImagesUpload(newImages);
    }
  };

  const canAddMore = currentImages.length < maxImages;

  return (
    <div className="space-y-2">
      {/* Images Grid */}
      {currentImages.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {currentImages.map((image, index) => (
            <div key={index} className="relative aspect-[2/3]">
              <img 
                src={image} 
                alt={`Imagen ${index + 1}`} 
                className="w-full h-full object-cover rounded-lg border"
              />
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-1 right-1 h-6 w-6"
                onClick={() => removeImage(index)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Upload Area */}
      {canAddMore && (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`
            border-2 border-dashed rounded-lg p-6 text-center cursor-pointer
            transition-colors duration-200
            ${isDragging 
              ? 'border-black bg-gray-100' 
              : 'border-gray-300 hover:border-gray-400'
            }
          `}
        >
          <ImageIcon className="h-8 w-8 mx-auto mb-2 text-gray-400" />
          <p className="text-sm text-gray-600 mb-1">{label}</p>
          <p className="text-xs text-gray-400">
            Formato {aspectRatio} recomendado
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {currentImages.length}/{maxImages} imágenes
          </p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple={maxImages > 1}
        onChange={(e) => {
          if (maxImages > 1) {
            handleMultipleFiles(e.target.files);
          } else {
            handleFileChange(e.target.files?.[0] || null);
          }
        }}
        className="hidden"
      />
    </div>
  );
}
