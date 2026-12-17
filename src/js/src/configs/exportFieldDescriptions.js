// Short descriptions of the Solr fields available for export.
// Based on the field comments in src/bundle/solr_config/conf/schema.xml.
const fieldDescriptions = {
  id: 'Unique ID of the record in the index.',
  index_time: 'When the record was added to the index.',
  author: 'Author taken from HTML meta tags, document metadata or image Exif data.',
  description: 'Description from the page\'s meta description / Dublin Core tag.',
  keywords: 'Keywords and hashtags extracted from the resource.',
  license_url: 'License URL declared on the page (links with rel="license").',
  content: 'The full extracted text: HTML with tags stripped, text of PDFs and Word documents etc. Can make exports very large.',
  content_encoding: 'Original character encoding of the content, e.g. UTF-8 or ISO-8859-1.',
  content_length: 'Size of the resource in bytes.',
  content_text_length: 'Length of the extracted text in characters.',
  content_language: 'Language of the text, as detected by Tika.',
  content_type_droid: 'MIME type as identified by DROID.',
  content_type_ext: 'File extension from the URL, e.g. "png" for my.sample.png.',
  content_type_full: 'Best-guess full MIME type, combining DROID, Tika, WARC and HTTP headers.',
  content_type_norm: 'Simplified content type, e.g. html, image, video, text.',
  content_type_served: 'MIME type sent by the web server when the resource was harvested.',
  content_type_tika: 'MIME type as identified by Tika.',
  content_type: 'MIME type of the resource.',
  content_type_version: 'Version of the file format, if known (e.g. PDF 1.4).',
  elements_used: 'The HTML elements used on the page.',
  hash: 'SHA-1 hash of the content. Identical files have identical hashes.',
  wayback_date: 'Harvest time as a number in the form YYYYMMDDhhmmss (Wayback format).',
  crawl_date: 'Date and time the resource was harvested.',
  crawl_dates: 'All harvest dates, if several harvests of the same URL were merged.',
  crawl_year: 'Year the resource was harvested.',
  crawl_years: 'All harvest years, if several harvests of the same URL were merged.',
  last_modified: 'Last-modified time stated by the resource itself (e.g. PDF or image metadata).',
  last_modified_year: 'Year of last_modified.',
  url_norm: 'Normalised URL: lowercased, http/https and trailing slashes collapsed. Good for matching URLs.',
  url_path: 'Path part of the URL, e.g. /foo/bar.png.',
  url: 'The original URL, exactly as harvested.',
  url_type: 'Type of URL: normal, robots.txt or slashpage (the front page of a domain).',
  domain: 'The registered domain, e.g. example.com.',
  host: 'The full host name, e.g. www.example.com.',
  host_surt: 'The host in SURT (reversed) form, e.g. (com,example,www,',
  public_suffix: 'Public suffix of the domain, e.g. dk or co.uk.',
  resourcename: 'Last part of the URL, typically the file name.',
  image_size: 'Image size in pixels (width × height).',
  image_height: 'Image height in pixels.',
  image_width: 'Image width in pixels.',
  links_images: 'URLs of images embedded on the page.',
  links_domains: 'Domains the page links to.',
  links_hosts: 'Hosts the page links to.',
  links_hosts_surts: 'Hosts the page links to, in SURT (reversed) form.',
  links_norm: 'Outgoing links from the page, in normalised form.',
  links_public_suffixes: 'Public suffixes of the domains the page links to.',
  links: 'Outgoing links from the page (not embedded images).',
  server: 'Web server software, as stated in the HTTP headers.',
  status_code: 'HTTP status code returned at harvest time, e.g. 200 or 404.',
  generator: 'Software that generated the resource, e.g. WordPress or Photoshop.',
  redirect_to_norm: 'Normalised target URL, if the response was a redirect (3xx).',
  source_file_path: 'Full path of the WARC/ARC file that holds the record.',
  source_file_offset: 'Byte offset of the record within its WARC/ARC file.',
  source_file: 'File name of the WARC/ARC file that holds the record.',
  record_type: 'Container format of the record: arc or warc.',
  collection: 'Collection name given when the content was indexed.',
  collections: 'Collection names given when the content was indexed.',
  text: 'Catch-all search field. It is not stored, so it is normally empty in exports.',
  title: 'Title of the page or document.',
  type: 'Human-readable content type, e.g. Web Page or Image.',
  warc_key_id: 'The WARC-Record-ID of the record.',
  warc_ip: 'IP address of the web server at harvest time (WARC-IP-Address).',
}

const ssdeepPattern = /^ssdeep_hash_bs_(\d+)$/

export function getExportFieldDescription(field) {
  if (Object.prototype.hasOwnProperty.call(fieldDescriptions, field)) {
    return fieldDescriptions[field]
  }
  const ssdeep = field.match(ssdeepPattern)
  if (ssdeep) {
    return `Fuzzy (ssdeep) hash of the content with block size ${ssdeep[1]}, used to find similar content.`
  }
  return ''
}
