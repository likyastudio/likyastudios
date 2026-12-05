-- Built-in menu theme per venue (NULL = the original "klasik" look) and an optional cover photo.
ALTER TABLE venues ADD COLUMN theme TEXT;
ALTER TABLE venues ADD COLUMN cover TEXT;
