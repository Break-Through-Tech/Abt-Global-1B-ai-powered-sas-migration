# AI-Powered SAS Migration

---

### 👥 **Team Members**

| Name             | GitHub Handle | Contribution                                                             |
|------------------|---------------|--------------------------------------------------------------------------|
| Christa Kulanda  | [@cmkulanda ](https://github.com/cmkulanda)   | Star Macro & Program 0: translated and tested helper functions |
| Diane Chege      | [@dianecheg ](https://github.com/dianecheg)  | Prompt Engineer: wrote AI guidelines and built the prompt library |
| Grace Petrov     | [@gpetrov2024](https://github.com/gpetrov2024)| Program 1 & Web App: translated and validated group scores, connected the full pipeline, and built the Star Ratings Studio app |
| Sahed Saad       | [@sahed-saad](https://github.com/sahed-saad)   | Program 2: built the loader, summary score, and tests |
| Maria Larson     | [@Mlars290](https://github.com/Mlars290)   | Documentation Lead: set up uv and the PR review process; managed the project board |
| Fiona Herzog     | [@fiherzog ](https://github.com/fiherzog)    | Program 0: translated and validated against SAS output |
| Francis Adom     | [@IngFrancis](https://github.com/IngFrancis) | K-means helper functions |

---

## 🎯 **Project Highlights**

- Building an LLM-based system to translate legacy SAS data pipelines into Python for Abt Global.
- Migrating a real-world SAS pipeline, the one used to generate CMS's Overall Hospital Quality Star Ratings, to Python. CMS shares this code only in SAS or R, so a Python version opens it to many more people.
- Validating translated Python outputs against original SAS outputs using row-count, column-level, and statistic comparisons.
- Documenting the underlying data processing logic to preserve institutional knowledge during modernization.
- Running all three translated programs together in Star Ratings Studio, a web app for exploring, comparing, and exporting the hospital star ratings.

---

## 👩🏽‍💻 **Setup and Installation**

We use uv to manage our Python environment. Dependencies are listed in `pyproject.toml`, and `uv.lock` pins the exact versions. Docker is only used for the Star Ratings Studio app and isn't needed to run the programs.

* Clone the repository: `git clone https://github.com/Break-Through-Tech/Abt-Global-1B-ai-powered-sas-migration.git`
* Install dependencies: `uv sync`
* Add a new library: `uv add <library>`
* Run the tests: `uv run pytest`
* Before pushing code, read [CONTRIBUTING.md](https://github.com/Break-Through-Tech/Abt-Global-1B-ai-powered-sas-migration/blob/main/CONTRIBUTING.md). Team decisions are logged in [DECISIONS.md](https://github.com/Break-Through-Tech/Abt-Global-1B-ai-powered-sas-migration/blob/main/DECISIONS.md).

### Run the programs

Run them one at a time, from the repo root. Program 2's `kmeans.py` runs the earlier Program 2 steps itself and writes the final star ratings (`data/Project_1/Python Output CSV/program_2/STAR_2025JUL.csv`).

```
cd data/Project_1/src
uv run python -m program_0
uv run python -m program_1
cd ../../..
uv run python data/Project_1/src/program_2/kmeans.py
```

The commands above run each program separately, and Program 2 reads SAS's Program 1 output files. To run all three programs together, use the Star Ratings Studio app. Step-by-step commands for each program are in the README in its folder under `data/Project_1/src/`.

### Run the Star Ratings Studio app

The app runs Programs 0, 1 and 2 together and shows the results in your browser. With Docker running, from the repo root:

```
docker compose up --build
```

Then open http://localhost:8000. See [app/README.md](https://github.com/Break-Through-Tech/Abt-Global-1B-ai-powered-sas-migration/blob/main/app/README.md) for setup without Docker, and [app/DEMO_GUIDE.md](https://github.com/Break-Through-Tech/Abt-Global-1B-ai-powered-sas-migration/blob/main/app/DEMO_GUIDE.md) for a walkthrough of each page.

---

## 🏗️ **Project Overview**

This project is part of Break Through Tech's Fall 2026 AI Studio program, in partnership with our host company, **Abt Global**, a research, technical assistance, and evaluation organization working in public health, education, and international development.

Our challenge was to explore how AI and large language models can help modernize legacy analytics workflows. Many organizations, including public agencies like the Centers for Medicare & Medicaid Services (CMS), still rely on SAS systems. Migrating these to Python is typically a very manual and slow process that involves: code translation, testing, validation, and documentation.

Our goal was to use LLMs to help translate SAS code into Python, validate that the outputs match, flag discrepancies, and document the underlying data logic, with human review at every step. We evaluated our approach against a real SAS pipeline used to calculate CMS's Overall Hospital Quality Star Ratings. A successful outcome reduces manual migration effort while preserving accuracy and business knowledge for organizations moving off SAS.

---

## 📊 **Data Exploration**

* **Dataset:** SAS programs, datasets, and logs from the [CMS Overall Hospital Quality Star Rating SAS package](https://qualitynet.cms.gov/inpatient/public-reporting/overall-ratings/software), under 1GB total
* **Format:** Legacy SAS programs and datasets, provided in both `.sas7bdat` and `.csv` formats, plus a SAS log file and HTML procedure output
* **Contents:** Four SAS programs, one input dataset, and ten output datasets covering measure averages, national averages, and outcome/process/patient-experience scores
* **What we did:** Reviewed the SAS code structure and macro logic, and conducted exploratory data analysis on the intermediate and final CSV outputs generated by the original SAS programs with pandas.

Our exploration revealed that only approximately 63% of the 4,566 hospitals received a star rating. Additionally, we observed that not all hospitals report the same measures or qualify for a star rating. 
They reported varying numbers of measures because they differ in the types of services they provide, the patient populations they serve, and the qualifying cases they treat.  As a result, certain quality measures may be inapplicable or have insufficient data for reporting. The differences in measure availability also directly influenced eligibility, as a hospital must report at least three measures in each of at least three of the five measure groups, where at least one qualifying group is either Mortality or Safety of Care. Bottomline, the following observations informed our primary objective to reproduce SAS' existing filtering rules, statistical calculations, and intentional missing values.

<p align="center">
  <img width="472" height="292" alt="Abt Global 1B EDA Visual" src="https://github.com/user-attachments/assets/8c8fbea8-380a-4d2a-9d83-27d11c7c134d" />
</p>

---

## 🧠 **Model Development**

### Methodology and Tool Selection

Rather than training a new machine learning model, our project leveraged existing large language models (LLMs) to assist in translating legacy SAS programs into Python while preserving their original statistical methods and business logic.

| Tool | Purpose and Justification |
| :--- | :--- |
| **Large Language Models (LLMs)** | Accelerate code translation, explain unfamiliar SAS operations, and identify potential discrepancies between implementations. |
| **Python** | Provide a widely adopted, open-source alternative to SAS that improves accessibility and maintainability. |
| **pandas** | Support data manipulation, filtering, aggregation, and statistical calculations. |
| **pytest** | Automate testing of individual functions and program outputs. |
| **datacompy** | Identify discrepancies between the original SAS and translated Python output tables. |
| **uv** | Maintain a consistent and reproducible Python environment across team members. |
| **GitHub** | Facilitate collaborative development, version control, documentation, and peer review. |

### AI-Assisted Translation Workflow

Our team developed a structured translation methodology that combined AI assistance, automated validation, and human oversight.

1. **Understand:** Use AI to explain the original SAS code, including its statistical operations, dependencies, and underlying business logic.
2. **Translate:** Generate equivalent Python code using standardized prompts that prioritize preserving the original SAS implementation rather than redesigning it.
3. **Cross-check:** Utilize a secondary AI model to identify discrepancies, unsupported assumptions, and potential translation errors.
4. **Validate:** Compare Python-generated outputs against the original SAS outputs through automated testing.
5. **Review:** Conduct peer reviews before approving and merging translated code into the repository.

Our prompt library and AI usage guidelines are documented in the [`ai/`](ai/) directory. Throughout this process, AI served as a translation assistant, while the original SAS outputs remained our source of truth.

### Pipeline Architecture

The CMS Overall Hospital Quality Star Rating methodology consists of three primary programs supported by a shared library of reusable helper functions.

| Component | Functionality |
| :--- | :--- |
| **Star Macros** | Provides reusable functions for hospital filtering, group scoring, reporting eligibility, clustering, and national benchmarking. |
| **Program 0** | Filters and standardizes hospital quality measures to establish a consistent scale for subsequent analysis. |
| **Program 1** | Calculates standardized scores across five healthcare quality measure groups: Mortality, Safety of Care, Readmission, Patient Experience, and Timely and Effective Care. |
| **Program 2** | Calculates weighted summary scores, determines reporting eligibility, establishes peer groups, and assigns hospital star ratings using K-means clustering. |

<p align="center">
<img width="955" height="285" alt="Abt Global 1B Transformation Process Visual" src="https://github.com/user-attachments/assets/671e5692-e37e-45a4-a09e-dc2f1f17f64b" />
</p>

The translated programs are integrated into an end-to-end Python pipeline that reproduces the original SAS rating methodology without requiring SAS software.

No additional model training or hyperparameter optimization was performed. Our primary objective was computational equivalence rather than predictive performance improvement.


---

## 📈 **Results & Key Findings**

* Program 0 is translated, merged, and validated against the SAS output.
* Program 1 is translated and validated against the SAS output for all five group tables (see `docs/program1/validation.md`).
* Program 2 is translated and merged: the loader, summary score, reporting, peer groups, K-means star ratings and national averages.
* The Python star ratings match SAS's for all 4,566 hospitals in the July 2025 data (233, 661, 939, 767 and 291 hospitals at 1 to 5 stars; 1,675 hospitals are not rated, in both). The ratings match both when Program 2 uses SAS's Program 1 outputs and when all three Python programs run together.
* All tests pass: `113 passed, 6 skipped` (`uv run pytest`), or `124 passed, 5 skipped` with the app tests included (`uv run --group app pytest`).
* Programs 0, 1 and 2 run together in the Star Ratings Studio app.

---

## 🚀 **Next Steps**
| Month | Milestone | Key Activities |
|---|---|---|
| **September** | Data Exploration & Setup | Explore SAS code structures, parse sample datasets, set up development environments. |
| **October** | Core System Development | Build translation modules, execution pipelines, and validation logic. |
| **November** | Pipeline Migration | Finalize and test Programs 0 to 2 with validation, finalize AI guidelines and docs, and prepare the final presentation. |

---

## 📝 **License**

This project is licensed under the MIT License.

---

## 📄 **References**

* [CMS Overall Hospital Quality Star Rating Software Package](https://qualitynet.cms.gov/inpatient/public-reporting/overall-ratings/software)
* [GitHub Projects Documentation](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects)

---

## 🙏 **Acknowledgements**

Thank you to our Challenge Advisor, **Anita Nti**, and our AI Studio Coach, **Nagalakshmi Pulivarthi**, for their guidance and support on this project.
