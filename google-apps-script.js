// ================================================================
// (주)이소로운 × 아미노핏 — 파트너십 문의 폼 연동 Apps Script
// ================================================================
// 📌 사용 방법:
//   1. https://script.google.com 접속
//   2. 새 프로젝트 만들기
//   3. 이 코드를 전체 복사 → 붙여넣기 (기존 내용 교체)
//   4. 상단 메뉴 [배포] → [새 배포]
//   5. 유형: 웹 앱 선택
//   6. 실행 계정: 나 (내 계정)
//   7. 액세스 권한: 모든 사용자 (익명 포함)
//   8. [배포] 클릭 → 생성된 웹 앱 URL을 복사
//   9. script.js 의 APPS_SCRIPT_URL 변수에 붙여넣기
// ================================================================

const SHEET_NAME = "파트너십 문의";   // 시트 이름 (변경 가능)

/**
 * HTTP GET — 연결 테스트용
 */
function doGet(e) {
    return ContentService
        .createTextOutput(JSON.stringify({ status: "ok", message: "Aminofit Partnership Form API 정상 작동 중" }))
        .setMimeType(ContentService.MimeType.JSON);
}

/**
 * HTTP POST — 폼 데이터 수신 및 스프레드시트 저장
 */
function doPost(e) {
    try {
        // ── 요청 데이터 파싱 ─────────────────────────────────
        let data;
        if (e.postData && e.postData.type === "application/json") {
            data = JSON.parse(e.postData.contents);
        } else if (e.parameter) {
            data = e.parameter;
        } else {
            throw new Error("데이터를 파싱할 수 없습니다.");
        }

        // ── 스프레드시트 연결 ────────────────────────────────
        const ss = SpreadsheetApp.getActiveSpreadsheet();
        let sheet = ss.getSheetByName(SHEET_NAME);

        // 시트가 없으면 자동 생성 + 헤더 추가
        if (!sheet) {
            sheet = ss.insertSheet(SHEET_NAME);
            const headers = [
                "접수번호", "접수일시", "담당자명", "회사명",
                "이메일", "관심 전략", "문의 내용", "처리 상태"
            ];
            sheet.appendRow(headers);

            // 헤더 스타일링
            const headerRange = sheet.getRange(1, 1, 1, headers.length);
            headerRange.setBackground("#6C63FF");
            headerRange.setFontColor("#FFFFFF");
            headerRange.setFontWeight("bold");
            headerRange.setFontSize(11);
            sheet.setFrozenRows(1);

            // 열 너비 자동 조정
            sheet.setColumnWidth(1, 80);   // 접수번호
            sheet.setColumnWidth(2, 160);  // 접수일시
            sheet.setColumnWidth(3, 100);  // 담당자명
            sheet.setColumnWidth(4, 150);  // 회사명
            sheet.setColumnWidth(5, 200);  // 이메일
            sheet.setColumnWidth(6, 220);  // 관심 전략
            sheet.setColumnWidth(7, 350);  // 문의 내용
            sheet.setColumnWidth(8, 100);  // 처리 상태
        }

        // ── 접수번호 생성 ────────────────────────────────────
        const lastRow = sheet.getLastRow();
        const rowNum = lastRow;  // 헤더 제외 실제 데이터 행 수
        const receiptNo = "AMF-" + String(rowNum).padStart(4, "0");

        // ── 현재 날짜/시간 (한국 시간) ────────────────────────
        const now = new Date();
        const kstOffset = 9 * 60 * 60 * 1000;
        const kstNow = new Date(now.getTime() + kstOffset);
        const timestamp = Utilities.formatDate(kstNow, "Asia/Seoul", "yyyy-MM-dd HH:mm:ss");

        // ── 전략 한글 변환 ───────────────────────────────────
        const strategyMap = {
            "b2b": "01. 스포츠 & 교육 기관 B2B 파트너십",
            "b2e": "02. 기업 복지 & 오피스 웰니스 솔루션",
            "collab": "03. 프리미엄 커뮤니티 공동 마케팅",
            "influencer": "04. 전문가 앰배서더 전략",
            "infra": "05. 유통 & 생산 인프라 제휴",
            "all": "전체 전략 논의"
        };
        const strategyLabel = strategyMap[data.strategy] || data.strategy || "미선택";

        // ── 데이터 행 추가 ───────────────────────────────────
        const newRow = [
            receiptNo,
            timestamp,
            data.partnerName || "",
            data.company || "",
            data.email || "",
            strategyLabel,
            data.message || "",
            "신규"
        ];
        sheet.appendRow(newRow);

        // ── 새 행 스타일 (짝수/홀수 줄 교차 배경) ───────────
        const dataRow = sheet.getLastRow();
        const rowRange = sheet.getRange(dataRow, 1, 1, newRow.length);
        if (dataRow % 2 === 0) {
            rowRange.setBackground("#F8F7FF");
        }

        // 처리 상태 열 색상
        sheet.getRange(dataRow, 8).setBackground("#E8F5E9").setFontColor("#2E7D32");

        // ── 이메일 알림 발송 (선택 사항 — 이메일 주소 설정 필요) ──
        sendEmailNotification(data, receiptNo, timestamp, strategyLabel);

        // ── 성공 응답 ─────────────────────────────────────────
        return ContentService
            .createTextOutput(JSON.stringify({
                status: "success",
                receiptNo: receiptNo,
                message: "문의가 정상적으로 접수되었습니다.",
                timestamp: timestamp
            }))
            .setMimeType(ContentService.MimeType.JSON);

    } catch (error) {
        // ── 오류 응답 ──────────────────────────────────────────
        console.error("오류 발생:", error);
        return ContentService
            .createTextOutput(JSON.stringify({
                status: "error",
                message: "처리 중 오류가 발생했습니다: " + error.message
            }))
            .setMimeType(ContentService.MimeType.JSON);
    }
}

/**
 * 이메일 알림 발송 (선택)
 * ADMIN_EMAIL 을 수신할 이메일 주소로 변경하세요.
 */
function sendEmailNotification(data, receiptNo, timestamp, strategyLabel) {
    try {
        const ADMIN_EMAIL = "여기에_알림받을_이메일@gmail.com";  // ← 변경 필요

        // 기본 계정 이메일이면 발송 (설정 안 된 경우 스킵)
        if (ADMIN_EMAIL.includes("여기에")) return;

        const subject = `[아미노핏 파트너십] 새 문의 접수 — ${receiptNo}`;
        const body = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  아미노핏 × 올리브앤미 파트너십 문의 접수
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 접수번호  : ${receiptNo}
📅 접수일시  : ${timestamp}
👤 담당자명  : ${data.partnerName || "-"}
🏢 회사명    : ${data.company || "-"}
📧 이메일    : ${data.email || "-"}
🎯 관심 전략 : ${strategyLabel}

📝 문의 내용:
${data.message || "(내용 없음)"}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
이 메일은 자동 발송입니다. | (주)이소로운
    `.trim();

        MailApp.sendEmail({
            to: ADMIN_EMAIL,
            subject: subject,
            body: body
        });
    } catch (err) {
        // 이메일 발송 실패해도 폼 접수는 정상 처리
        console.warn("이메일 발송 실패:", err.message);
    }
}
