import { useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CloudUpload, ClipboardPaste, FileImage, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button } from './Button';
import { ProgressBar } from './ProgressBar';

interface FileUploadBoxProps {
  title?: string;
  description?: string;
  accept?: string;
  multiple?: boolean;
  isLoading?: boolean;
  progress?: number;
  hint?: string;
  onFileSelect?: (files: FileList | null) => void;
  onPasteClick?: () => void;
}

export function FileUploadBox({
  title = 'Upload screenshot',
  description = 'Drop a bus screenshot here, choose a file, or paste an image from your clipboard.',
  accept = 'image/*',
  multiple = false,
  isLoading = false,
  progress = 0,
  hint = 'PNG, JPG, or WEBP up to 10 MB',
  onFileSelect,
  onPasteClick,
}: FileUploadBoxProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onFileSelect?.(files);
  };

  return (
    <motion.div
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        handleFiles(event.dataTransfer.files);
      }}
      className={cn(
        'rounded-2xl border border-dashed bg-white p-5 shadow-soft transition-all sm:p-6',
        isDragging ? 'border-brand-500 bg-brand-50/60' : 'border-slate-200',
      )}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-brand-50 p-3 text-brand-700">
              <CloudUpload size={20} />
            </div>
            <div>
              <p className="text-base font-semibold text-slate-900">{title}</p>
              <p className="text-sm text-slate-600">{description}</p>
            </div>
          </div>
          <p className="text-sm text-slate-500">{hint}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={accept}
            multiple={multiple}
            className="hidden"
            onChange={(event) => handleFiles(event.target.files)}
          />
          <Button
            variant="secondary"
            leftIcon={<FileImage size={16} />}
            onClick={() => inputRef.current?.click()}
            type="button"
          >
            Choose file
          </Button>
          <Button
            variant="ghost"
            leftIcon={<ClipboardPaste size={16} />}
            onClick={onPasteClick}
            type="button"
          >
            Paste image
          </Button>
        </div>
      </div>

      {isLoading ? <ProgressBar className="mt-5" value={progress} label="Preparing OCR" /> : null}

      <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
        <span className="flex items-center gap-2">
          <FileImage size={16} className="text-brand-600" />
          Image preview and OCR status appear here
        </span>
        <button
          className="inline-flex items-center gap-1 text-slate-400 transition hover:text-slate-600"
          type="button"
          onClick={() => inputRef.current && (inputRef.current.value = '')}
        >
          <X size={14} /> Clear
        </button>
      </div>
    </motion.div>
  );
}
