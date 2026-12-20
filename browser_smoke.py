from playwright.sync_api import sync_playwright
from pathlib import Path
import time, json
import os
base=os.environ.get('BASE_URL','http://127.0.0.1:8000/')
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'])
 for name in ['PortalTab']:
  c=b.new_context(viewport={'width':1280,'height':800});page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  page.goto(base);print(name, 'loaded',flush=True)
  if True:
   peer=c.new_page();peer.goto(base);peer.wait_for_timeout(500);assert '1 peer' in page.locator('#connection').inner_text();page.locator('#spawn').click();assert 'ball here' in page.locator('#connection').inner_text();peer.close();page.wait_for_timeout(1800);assert '0 peer' in page.locator('#connection').inner_text()
  assert not errors,errors
  page.screenshot(path='screenshot.jpg',type='jpeg',quality=65)
  page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(200);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),name+' horizontal overflow'
  assert not errors,errors
  print(name,'browser smoke PASS',flush=True);c.close()
 b.close()
