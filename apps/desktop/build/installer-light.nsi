; دار بر الوالدين — نسخة كمبيوتر خفيفة (أقل من 1 ميجا)
; تثبّت ملف النظام وتعمل أيقونة على سطح المكتب تفتحه في نافذة خاصة بمتصفح Edge (أو Chrome) من غير إنترنت.
; البناء: makensis -DHTML=<Dar-Alwalidain.html> -DOUT=<ملف الإخراج> installer-light.nsi
Unicode true
ManifestDPIAware true
SetCompressor /SOLID lzma

!define APPNAME   "دار بر الوالدين"
!define OLDNAME   "دار الوالدين"
!define VERSION   "2.1.0"
!define UNINSTKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\DarAlwalidainLight"
!define PAGE      "dar-alwalidain.html"

Name "${APPNAME}"
OutFile "${OUT}"
RequestExecutionLevel user
BrandingText "${APPNAME}"

VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1025 "ProductName" "${APPNAME}"
VIAddVersionKey /LANG=1025 "FileDescription" "تثبيت نظام دار بر الوالدين: الحضانة ودار القرآن"
VIAddVersionKey /LANG=1025 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1025 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1025 "CompanyName" "Dar Birr Alwalidain"
VIAddVersionKey /LANG=1025 "LegalCopyright" "Dar Birr Alwalidain"

Var Browser
Var PageUrl

!include "MUI2.nsh"
!define MUI_ICON   "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_WELCOMEPAGE_TITLE "أهلًا بيك في برنامج دار بر الوالدين"
!define MUI_WELCOMEPAGE_TEXT "البرنامج ده هيتثبت على الجهاز ويشتغل من غير إنترنت، وهيعمل أيقونة «دار بر الوالدين» على سطح المكتب. فيه قسمين: الحضانة ودار القرآن.$\r$\n$\r$\nكل البيانات بتتحفظ على الجهاز ده بس، فيُفضّل عمل نسخة احتياطية كل أسبوع من صفحة «البيانات» داخل البرنامج.$\r$\n$\r$\nاضغط «التالي» للمتابعة."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION LaunchApp
!define MUI_FINISHPAGE_RUN_TEXT "افتح دار بر الوالدين دلوقتي"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Arabic"

; مكان ثابت بحروف إنجليزية بس (C:\Users\Public)، عشان رابط الصفحة يشتغل حتى لو اسم مستخدم ويندوز بالعربي
Function .onInit
  ReadEnvStr $INSTDIR PUBLIC
  StrCmp $INSTDIR "" 0 +2
    StrCpy $INSTDIR "C:\Users\Public"
  StrCpy $INSTDIR "$INSTDIR\DarAlwalidain"
FunctionEnd

Function un.onInit
  ReadEnvStr $INSTDIR PUBLIC
  StrCmp $INSTDIR "" 0 +2
    StrCpy $INSTDIR "C:\Users\Public"
  StrCpy $INSTDIR "$INSTDIR\DarAlwalidain"
FunctionEnd

; يدوّر على Edge وبعدين Chrome
Function FindBrowser
  ReadRegStr $Browser HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" ""
  IfFileExists $Browser done
  ReadRegStr $Browser HKCU "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" ""
  IfFileExists $Browser done
  StrCpy $Browser "$PROGRAMFILES32\Microsoft\Edge\Application\msedge.exe"
  IfFileExists $Browser done
  StrCpy $Browser "$PROGRAMFILES64\Microsoft\Edge\Application\msedge.exe"
  IfFileExists $Browser done
  ReadRegStr $Browser HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" ""
  IfFileExists $Browser done
  ReadRegStr $Browser HKCU "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" ""
  IfFileExists $Browser done
  StrCpy $Browser ""
  done:
FunctionEnd

; file:///C:/Users/Public/DarAlwalidain/dar-alwalidain.html
Function MakeUrl
  StrCpy $PageUrl ""
  StrCpy $0 "$INSTDIR\${PAGE}"
  StrCpy $1 0
  loop:
    StrCpy $2 $0 1 $1
    StrCmp $2 "" end
    StrCmp $2 "\" 0 +3
      StrCpy $PageUrl "$PageUrl/"
      Goto next
    StrCmp $2 " " 0 +3
      StrCpy $PageUrl "$PageUrl%20"
      Goto next
    StrCpy $PageUrl "$PageUrl$2"
    next:
    IntOp $1 $1 + 1
    Goto loop
  end:
  StrCpy $PageUrl "file:///$PageUrl"
FunctionEnd

!macro Shortcut LNK
  StrCmp $Browser "" +3
    CreateShortCut "${LNK}" "$Browser" '--app="$PageUrl"' "$INSTDIR\icon.ico" 0
    Goto +2
    CreateShortCut "${LNK}" "$INSTDIR\${PAGE}" "" "$INSTDIR\icon.ico" 0
!macroend

Function LaunchApp
  StrCmp $Browser "" 0 +3
    ExecShell "open" "$INSTDIR\${PAGE}"
    Return
  Exec '"$Browser" --app="$PageUrl"'
FunctionEnd

Section "Install"
  SetOutPath "$INSTDIR"
  ; نفس اسم الملف ونفس المكان في كل تحديث، فالبيانات المحفوظة تفضل زي ما هي
  File "/oname=${PAGE}" "${HTML}"
  File "icon.ico"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  Call FindBrowser
  Call MakeUrl
  ; الأيقونات القديمة باسم «دار الوالدين» تتشال، والبيانات زي ما هي
  Delete "$DESKTOP\${OLDNAME}.lnk"
  Delete "$SMPROGRAMS\${OLDNAME}.lnk"
  !insertmacro Shortcut "$DESKTOP\${APPNAME}.lnk"
  !insertmacro Shortcut "$SMPROGRAMS\${APPNAME}.lnk"
  WriteRegStr   HKCU "${UNINSTKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr   HKCU "${UNINSTKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr   HKCU "${UNINSTKEY}" "Publisher" "Dar Birr Alwalidain"
  WriteRegStr   HKCU "${UNINSTKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr   HKCU "${UNINSTKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr   HKCU "${UNINSTKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoRepair" 1
SectionEnd

; الحذف يشيل البرنامج والأيقونات بس — البيانات المحفوظة في المتصفح تفضل زي ما هي
Section "Uninstall"
  Delete "$DESKTOP\${APPNAME}.lnk"
  Delete "$SMPROGRAMS\${APPNAME}.lnk"
  Delete "$INSTDIR\${PAGE}"
  Delete "$INSTDIR\icon.ico"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${UNINSTKEY}"
SectionEnd
