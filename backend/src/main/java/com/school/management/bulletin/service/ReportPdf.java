package com.school.management.bulletin.service;

import com.school.management.bulletin.entity.Bulletin;
import java.io.ByteArrayOutputStream;
import java.nio.charset.Charset;
import java.util.ArrayList;
import java.util.Locale;

/** Text-only A4 export of the stored results. Each line is a PDF hexadecimal string. */
final class ReportPdf {
    private static final Charset TEXT=Charset.forName("windows-1252");
    private final ByteArrayOutputStream bytes=new ByteArrayOutputStream();
    private final ArrayList<Integer> offsets=new ArrayList<>();

    private void write(String text){
        bytes.writeBytes(text.getBytes(java.nio.charset.StandardCharsets.US_ASCII));
    }

    private void object(String content){
        offsets.add(bytes.size());
        write(offsets.size()+" 0 obj\n"+content+"\nendobj\n");
    }

    static byte[] render(Bulletin report){
        var lines=new ArrayList<String>();
        String text=java.util.Objects.toString(report.details,"")+"\nMoyenne : "+report.moyenne.stripTrailingZeros().toPlainString()+"/20\n"
            +java.util.Objects.toString(report.appreciation,"");
        for(String line:text.split("\\R")){
            for(int pos=0;pos<=line.length();pos+=76){
                lines.add(line.substring(pos,Math.min(pos+76,line.length())));
                if(pos+76>=line.length()) break;
            }
        }
        return new ReportPdf().document(report,lines);
    }

    private byte[] document(Bulletin report,ArrayList<String> lines){
        int pages=(lines.size()+47)/48;
        write("%PDF-1.4\n");
        object("<< /Type /Catalog /Pages 2 0 R >>");
        var kids=new StringBuilder();
        for(int i=0;i<pages;i++) kids.append(4+i*2).append(" 0 R ");
        object("<< /Type /Pages /Kids ["+kids+"] /Count "+pages+" >>");
        object("<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>");
        for(int i=0;i<pages;i++){
            int stream=5+i*2;
            object("<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 3 0 R >> >> "
                +"/MediaBox [0 0 595 842] /Contents "+stream+" 0 R >>");
            var content=new StringBuilder("BT /F1 10 Tf 48 790 Td 15 TL\n");
            line(content,"Bulletin "+report.id+" | Inscription "+report.inscription+" | Periode "+report.periode
                +" | "+report.publication+" | "+(i+1)+"/"+pages);
            line(content,"");
            for(var value:lines.subList(i*48,Math.min(lines.size(),(i+1)*48))) line(content,value);
            content.append("ET\n");
            object("<< /Length "+content.length()+" >>\nstream\n"+content+"endstream");
        }
        int xref=bytes.size();
        write("xref\n0 "+(offsets.size()+1)+"\n0000000000 65535 f \n");
        for(int offset:offsets) write(String.format(Locale.ROOT,"%010d 00000 n \n",offset));
        write("trailer\n<< /Size "+(offsets.size()+1)+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n");
        return bytes.toByteArray();
    }

    private static void line(StringBuilder out,String value){
        out.append('<').append(java.util.HexFormat.of().formatHex(value.getBytes(TEXT))).append("> Tj T*\n");
    }
}
