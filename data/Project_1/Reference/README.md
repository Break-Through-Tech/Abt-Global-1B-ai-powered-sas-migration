# Reference data

## hospital_general_information.csv

Hospital names and locations, used only for display in Star Ratings Studio. Nothing in the
pipeline reads it, so it cannot change any score or rating.

* **Source:** CMS Provider Data Catalog, "Hospital General Information" (dataset `xubh-q36u`),
  https://data.cms.gov/provider-data/dataset/xubh-q36u
* **Release:** modified 2026-10-26, downloaded 2026-11-27.
* **Columns kept:** `PROVIDER_ID` (CCN, renamed from Facility ID), `name`, `city`, `state`, `zip`,
  `hospital_type`. Every other column was dropped, including CMS's published overall rating, so it
  is never confused with the ratings this project reproduces.
* **Coverage:** 4,479 of the 4,566 hospitals in `alldata_2025jul` match. The rest closed or changed
  CCN after July 2025 and are shown by CCN only.

To refresh it, download the current CSV from the link above and keep the same six columns.
