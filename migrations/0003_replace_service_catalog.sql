-- Replace the service catalog while preserving the clinic's other settings.
WITH services(position, title_en, title_hi, description_en, description_hi) AS (
  VALUES
    (0, 'Erection Concerns (ED)', 'स्तंभन संबंधी समस्या (ED)',
        'Confidential consultation for erection-related concerns and appropriate medical guidance.',
        'स्तंभन संबंधी समस्याओं पर गोपनीय परामर्श और उचित चिकित्सा मार्गदर्शन।'),
    (1, 'Early Ejaculation (PE)', 'शीघ्रपतन (PE)',
        'Private consultation to discuss early ejaculation concerns and suitable care options.',
        'शीघ्रपतन से जुड़ी चिंताओं और देखभाल के उपयुक्त विकल्पों पर निजी परामर्श।'),
    (2, 'Low Sexual Stamina', 'कम यौन सहनशक्ति',
        'Personalized consultation to discuss sexual health concerns and overall well-being.',
        'यौन स्वास्थ्य से जुड़ी चिंताओं और समग्र सेहत पर व्यक्तिगत परामर्श।'),
    (3, 'Low Sperm Count', 'शुक्राणुओं की कम संख्या',
        'Medical consultation for concerns related to sperm count and reproductive health.',
        'शुक्राणुओं की संख्या और प्रजनन स्वास्थ्य से जुड़ी चिंताओं पर चिकित्सा परामर्श।')
),
catalog AS (
  SELECT json_group_array(json(item)) AS items
  FROM (
    SELECT json_object(
      'title', json_object('en', title_en, 'hi', title_hi),
      'short', json_object('en', description_en, 'hi', description_hi),
      'detail', json_object('en', '', 'hi', '')
    ) AS item
    FROM services
    ORDER BY position
  )
)
INSERT INTO content(id, data, updated_at)
SELECT 1, json_object('services', json(items)), CAST(strftime('%s', 'now') AS INTEGER) * 1000
FROM catalog
WHERE 1
ON CONFLICT(id) DO UPDATE SET
  data = json_set(content.data, '$.services', json_extract(excluded.data, '$.services')),
  updated_at = MAX(content.updated_at + 1, excluded.updated_at);
