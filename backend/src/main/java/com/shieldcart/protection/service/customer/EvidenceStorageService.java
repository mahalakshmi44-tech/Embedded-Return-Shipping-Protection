package com.shieldcart.protection.service.customer;

import com.shieldcart.protection.exception.PayloadTooLargeException;
import com.shieldcart.protection.exception.ResourceNotFoundException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

/**
 * Controlled claim evidence file storage service (PRD Page 65).
 * Validates actual file magic bytes (JPEG, PNG, PDF), enforces size limits, and uses server-generated filenames.
 */
@Service
public class EvidenceStorageService {

    private final Path storageRoot;
    private final long maxBytes;

    public EvidenceStorageService(
        @Value("${app.upload.evidence-dir:./uploads/evidence}") String evidenceDir,
        @Value("${app.upload.max-evidence-bytes:5242880}") long maxBytes
    ) {
        this.storageRoot = Paths.get(evidenceDir).toAbsolutePath().normalize();
        this.maxBytes = maxBytes;
    }

    public String storeEvidence(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }
        if (file.getSize() > maxBytes) {
            throw new PayloadTooLargeException("Evidence file exceeds the 5 MB limit.");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new IllegalArgumentException("Unable to read uploaded evidence file.");
        }

        if (bytes.length > maxBytes) {
            throw new PayloadTooLargeException("Evidence file exceeds the 5 MB limit.");
        }

        String detectedExtension = detectAllowedExtension(bytes, file.getOriginalFilename());
        if (detectedExtension == null) {
            throw new IllegalArgumentException("Only valid JPEG, PNG, or PDF files are accepted as claim evidence.");
        }

        String safeFileName = UUID.randomUUID() + "." + detectedExtension;
        try {
            Files.createDirectories(storageRoot);
            Path target = storageRoot.resolve(safeFileName).normalize();
            if (!target.startsWith(storageRoot)) {
                throw new IllegalArgumentException("Invalid storage path.");
            }
            Files.write(target, bytes);
            return safeFileName;
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store claim evidence file.", ex);
        }
    }

    public EvidenceResource loadEvidence(String storedFileName) {
        if (storedFileName == null || storedFileName.isBlank()) {
            throw new ResourceNotFoundException("No evidence file is attached to this claim.");
        }
        Path resolved = storageRoot.resolve(storedFileName).normalize();
        if (!resolved.startsWith(storageRoot) || !Files.exists(resolved)) {
            throw new ResourceNotFoundException("Evidence file not found.");
        }
        try {
            byte[] bytes = Files.readAllBytes(resolved);
            String mediaType;
            if (storedFileName.endsWith(".png")) {
                mediaType = "image/png";
            } else if (storedFileName.endsWith(".pdf")) {
                mediaType = "application/pdf";
            } else {
                mediaType = "image/jpeg";
            }
            return new EvidenceResource(storedFileName, mediaType, bytes);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read claim evidence file.", ex);
        }
    }

    private String detectAllowedExtension(byte[] bytes, String originalFilename) {
        if (bytes.length < 5) {
            return null;
        }
        String lowerName = originalFilename == null ? "" : originalFilename.toLowerCase();

        boolean isJpegMagic = (bytes[0] & 0xFF) == 0xFF
            && (bytes[1] & 0xFF) == 0xD8
            && (bytes[2] & 0xFF) == 0xFF;
        if (isJpegMagic && (lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg") || lowerName.isEmpty())) {
            return "jpg";
        }

        boolean isPngMagic = bytes.length >= 8
            && (bytes[0] & 0xFF) == 0x89
            && bytes[1] == 0x50
            && bytes[2] == 0x4E
            && bytes[3] == 0x47
            && bytes[4] == 0x0D
            && bytes[5] == 0x0A
            && bytes[6] == 0x1A
            && bytes[7] == 0x0A;
        if (isPngMagic && (lowerName.endsWith(".png") || lowerName.isEmpty())) {
            return "png";
        }

        // PDF magic header: %PDF-
        boolean isPdfMagic = bytes[0] == 0x25
            && bytes[1] == 0x50
            && bytes[2] == 0x44
            && bytes[3] == 0x46
            && bytes[4] == 0x2D;
        if (isPdfMagic && (lowerName.endsWith(".pdf") || lowerName.isEmpty())) {
            return "pdf";
        }

        return null;
    }

    public record EvidenceResource(String fileName, String contentType, byte[] bytes) {
    }
}
