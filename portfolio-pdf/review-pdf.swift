import Foundation
import PDFKit
import AppKit
let root=URL(fileURLWithPath:FileManager.default.currentDirectoryPath).appendingPathComponent("portfolio-pdf")
for variant in ["presentation","email"] {
 let url=root.appendingPathComponent("output/Talal-Halawi-Portfolio-2026-\(variant).pdf")
 guard let doc=PDFDocument(url:url) else {fatalError("PDF could not open")}
 var links=0; var characters=0
 for i in 0..<doc.pageCount {
  let page=doc.page(at:i)!
  characters += page.string?.count ?? 0
  links += page.annotations.filter{$0.action is PDFActionURL}.count
  if variant == "presentation" {
   let size=NSSize(width:1210,height:681)
   let image=page.thumbnail(of:size,for:.mediaBox)
   let rep=NSBitmapImageRep(data:image.tiffRepresentation!)!
   try! rep.representation(using:.png,properties:[:])!.write(to:root.appendingPathComponent(String(format:"review/pdf-page-%02d.png",i+1)))
  }
 }
 print("\(variant): \(doc.pageCount) pages; \(characters) selectable characters; \(links) clickable links")
}
