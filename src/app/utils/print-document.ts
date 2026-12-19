export async function printDocument(elements: readonly HTMLElement[], title: string): Promise<void> {
  if (elements.length === 0) {
    throw new Error('There is no content to print.');
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    throw new Error('Allow pop-ups to print.');
  }

  try {
    const printDocument = printWindow.document;
    printDocument.title = title;

    const base = printDocument.createElement('base');
    base.href = document.baseURI;
    printDocument.head.append(base);
    printDocument.documentElement.setAttribute(
      'data-theme',
      document.documentElement.getAttribute('data-theme') ?? 'light'
    );

    for (const style of document.head.querySelectorAll('link[rel="stylesheet"], style')) {
      const copy = style.cloneNode(true);
      if (style instanceof HTMLLinkElement && copy instanceof HTMLLinkElement) {
        copy.href = style.href;
      }
      printDocument.head.append(copy);
    }

    const printPages = elements.map(element => {
      const copy = element.cloneNode(true) as HTMLElement;
      copy.classList.add('app-print-page');
      return copy;
    });
    printDocument.body.replaceChildren(...printPages);

    const printStyles = printDocument.createElement('style');
    printStyles.textContent = `
      @page { size: A4; margin: 0; }
      html, body {
        width: 100%;
        margin: 0 !important;
        padding: 0 !important;
        overflow: visible !important;
        background: #fff !important;
      }
      body * { visibility: hidden !important; }
      .app-print-page,
      .app-print-page * { visibility: visible !important; }
      .app-print-page {
        display: block !important;
        position: static !important;
        width: 100% !important;
        max-width: none !important;
        min-height: 0 !important;
        height: auto !important;
        margin: 0 !important;
        padding: 8mm !important;
        box-sizing: border-box !important;
        border: 0 !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        overflow: visible !important;
      }
      .app-print-page .overflow-x-auto { overflow: visible !important; }
      .app-print-page table { width: 100% !important; min-width: 0 !important; }
      .app-print-page tr { break-inside: avoid; page-break-inside: avoid; }
      .invoice-template-picker { display: none !important; }
      .bulk-invoice-page { break-after: page; page-break-after: always; }
      .bulk-invoice-page:last-child { break-after: auto; page-break-after: auto; }
    `;
    printDocument.head.append(printStyles);

    const stylesheets = [...printDocument.head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')];
    await Promise.all(stylesheets.map(link => {
      if (link.sheet) return Promise.resolve();
      return new Promise<void>((resolve, reject) => {
        link.addEventListener('load', () => resolve(), { once: true });
        link.addEventListener('error', () => reject(new Error(`Failed to load print stylesheet: ${link.href}`)), { once: true });
      });
    }));

    printWindow.addEventListener('afterprint', () => printWindow.close(), { once: true });
    printWindow.focus();
    printWindow.print();
  } catch (error) {
    printWindow.close();
    throw error;
  }
}
