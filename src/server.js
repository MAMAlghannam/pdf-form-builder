const express = require('express');
const multer = require('multer');
const fs = require('fs');
const { PDFDocument, rgb, PDFName, PDFTextField, PDFButton } = require('pdf-lib');

const app = express();
const upload = multer({ dest: './uploads/' });

console.log(__dirname)

app.use(express.static(__dirname + '/public'));
app.use(express.json({ limit: '10mb' }));

app.post('/process', upload.single('pdf'), async (req, res) => {
    try {
        const filePath = req.file.path;
        const fields = JSON.parse(req.body.fields);

        const existingPdfBytes = fs.readFileSync(filePath);
        const pdfDoc = await PDFDocument.load(existingPdfBytes);

        const form = pdfDoc.getForm();
        const pages = pdfDoc.getPages();

        removeAllFieldIfExists(form);

        fields.forEach(f => {
            const page = pages[f.page - 1];

            if (f.type === 'text') {
                const field = form.createTextField(f.name);

                // Initialize appearance
                field.setText('');

                field.addToPage(page, {
                    x: f.x,
                    y: f.y,
                    width: f.width,
                    height: f.height,
                    borderWidth: 0 // remove visible border
                });

                // 🔥 Force-remove border + background at PDF level
                const widgets = field.acroField.getWidgets();

                widgets.forEach(w => {
                    const dict = w.dict;

                    // Remove border (BS = Border Style)
                    dict.set(
                        PDFName.of('BS'),
                        pdfDoc.context.obj({ W: 0 })
                    );

                    // Remove background (MK = Appearance characteristics)
                    dict.set(
                        PDFName.of('MK'),
                        pdfDoc.context.obj({})
                    );
                });

            } else if (f.type === 'image') {
                const button = form.createButton(f.name);

                // Add button to page
                button.addToPage("", page, {
                    x: f.x,
                    y: f.y,
                    width: f.width,
                    height: f.height,
                    borderWidth: 0, // no border (optional),
                });

                // OPTIONAL: add placeholder appearance (so you can see it)
                const widgets = button.acroField.getWidgets();

                widgets.forEach(w => {
                    const dict = w.dict;

                    // Remove border
                    dict.set(
                        PDFName.of('BS'),
                        pdfDoc.context.obj({ W: 0 })
                    );

                    // Remove background
                    dict.set(
                        PDFName.of('MK'),
                        pdfDoc.context.obj({})
                    );
                });
            }
        });

        const pdfBytes = await pdfDoc.save();

        // cleanup temp file
        fs.unlinkSync(filePath);

        res.setHeader('Content-Type', 'application/pdf');
        res.send(Buffer.from(pdfBytes));

    } catch (err) {
        console.error(err);
        res.status(500).send('Error processing PDF');
    }
});

app.post('/find-fields', upload.single('pdf'), async (req, res) => {

    try {
        const filePath = req.file.path;

        const existingPdfBytes = fs.readFileSync(filePath);
        const pdfDoc = await PDFDocument.load(existingPdfBytes);

        const form = pdfDoc.getForm();

        const listOfFieldsPositions = [];

        form.getFields().forEach(f => {
            let type = '';

            if(f instanceof PDFTextField)
                type = 'text'
            else if(f instanceof PDFButton)
                type = 'image'

            const widgets = f.acroField.getWidgets();
            
            let fieldPosition = {};

            widgets.forEach((widget) => {
                fieldPosition = widget.getRectangle();
            });

            listOfFieldsPositions.push({...fieldPosition, name: f.getName(), type});
            
        })

        res.setHeader('Content-Type', 'application/json');
        res.send(listOfFieldsPositions)

    } catch (error) {
        console.error(error);
        res.status(500).send('Error processing PDF');
    }
})

function removeAllFieldIfExists(form) {

    form.getFields().forEach((f) => {
        while (f.acroField.getWidgets().length) {
            f.acroField.removeWidget(0);
        }
        form.removeField(f)
    })

}

app.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});