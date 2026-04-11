# Pdf Form Builder

### Simple small web-based tool can add the "AcroForms" fields which will make the pdf file interactive, it's needed for cases when having a form PDF file and wanted to fill these form programatically using iText in java, pdf-lib in NodeJS, etc...

#### It's very small simple tool don't expect high UI/UX level.

#### Currently it supports only: 
- Single page
- Text and Image fields (basically it's `PushButton` usually you need to put an icon for it as an image)
- Discover available fields (helps for editing pre-existed fields)

#### Possible improvments:
- Support multiple pages
- Support radio buttons field
- Support checkbox fields
- Support dropdown lists

### How to run:
- #### Local development
    ```shell
    npm install
    ```
    ```shell
    npm start
    ```

- #### Docker + compose
    ```shell
    docker compose up -d
    ```

should be available at http://localhost:3000


### Demo
<video controls src="https://github.com/MAMAlghannam/pdf-form-builder/raw/refs/heads/main/pdf-form-builder-demo.mp4" title="Demo"></video>