import * as React from "react";
import { Upload } from "lucide-react";
import { Label } from "./Label";

export interface FileUploadProps {
  label?: string;
  hint?: string;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  onFilesSelected?: (files: File[]) => void;
  className?: string;
}

export function FileUpload({
  label,
  hint = "PDF or PNG · Max 10 MB",
  accept,
  multiple,
  disabled,
  onFilesSelected,
  className,
}: FileUploadProps) {
  const inputId = React.useId();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = React.useState(false);

  const handleFiles = (files: FileList | null) => {
    if (disabled || !files || files.length === 0) return;
    const selected = Array.from(files);
    onFilesSelected?.(multiple ? selected : selected.slice(0, 1));
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className={className}>
      {label && <Label htmlFor={inputId}>{label}</Label>}
      <label
        htmlFor={inputId}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) setDragActive(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragActive(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setDragActive(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragActive(false);
          handleFiles(event.dataTransfer.files);
        }}
        className={[
          "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors",
          disabled
            ? "cursor-not-allowed border-border bg-page/50 opacity-60"
            : dragActive
              ? "border-primary bg-primary-soft/50"
              : "border-border bg-page/40 hover:border-primary hover:bg-primary-soft/30",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent-dark">
          <Upload className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="text-sm text-slate">
          <span className="font-semibold text-primary-dark">
            Click to upload
          </span>{" "}
          or drag a file here
        </span>
        <span className="mt-1.5 text-xs text-muted">{hint}</span>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(event) => handleFiles(event.target.files)}
          className="sr-only"
        />
      </label>
    </div>
  );
}
