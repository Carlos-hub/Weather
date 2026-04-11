/** Strip HTML tags from Laravel pagination link labels. */
export function stripHtml(label: string): string {
    return label.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
}
