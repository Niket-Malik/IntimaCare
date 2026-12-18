-- Update only the retired built-in help text, preserving custom FAQs and clinic settings.
WITH revised AS (
  SELECT content.id, json_group_array(json(
    json_replace(faq.value,
      '$.detail.en', replace(json_extract(faq.value, '$.detail.en'),
        'Use Help for the tour, voice instructions and display options.',
        'Use Help for the guided tour and display options.'),
      '$.detail.hi', replace(json_extract(faq.value, '$.detail.hi'),
        'गाइड, आवाज़ और स्क्रीन सेटिंग के लिए मदद खोलें।',
        'वेबसाइट गाइड और स्क्रीन सेटिंग के लिए मदद खोलें।')
    )
  )) AS faq
  FROM content, json_each(content.data, '$.faq') AS faq
  WHERE json_type(content.data, '$.faq') = 'array'
  GROUP BY content.id
)
UPDATE content SET
  data = json_set(data, '$.faq', json((SELECT faq FROM revised WHERE revised.id=content.id))),
  updated_at = MAX(updated_at + 1, CAST(strftime('%s', 'now') AS INTEGER) * 1000)
WHERE id IN (SELECT id FROM revised)
  AND data <> json_set(data, '$.faq', json((SELECT faq FROM revised WHERE revised.id=content.id)));
