from playwright.sync_api import sync_playwright
from pathlib import Path
import time, json
import os
base=os.environ.get('BASE_URL','http://127.0.0.1:8000/')
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'])
 for name in ['PortalTab']:
  c=b.new_context(viewport={'width':1280,'height':800});page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  page.add_init_script("Object.defineProperties(window,{screenX:{value:0},screenY:{value:0},outerWidth:{get:()=>innerWidth},outerHeight:{get:()=>innerHeight}})");page.goto(base);print(name, 'loaded',flush=True)
  if True:
   peer=c.new_page();peer.add_init_script("Object.defineProperties(window,{screenX:{value:1280},screenY:{value:0},outerWidth:{get:()=>innerWidth},outerHeight:{get:()=>innerHeight}})");peer.goto(base);page.wait_for_function("document.querySelector('#connection').textContent.includes('right')");page.mouse.move(1080,400);page.mouse.down();page.mouse.move(1220,400);page.mouse.up();page.wait_for_function("document.querySelector('#telemetry').textContent.includes('Sent 1')");peer.wait_for_function("document.querySelector('#telemetry').textContent.includes('Received 1')");page.evaluate("send('handoff',{to:[...peers.keys()][0],token:crypto.randomUUID(),seq:1,ball:{x:12,y:100,vx:200,vy:0}})");peer.wait_for_timeout(150);assert peer.evaluate('handoffs')==1;peer.screenshot(path='screenshot.jpg',type='jpeg',quality=88);page.screenshot(path='screenshot-sender.jpg',type='jpeg',quality=88);peer.close();page.wait_for_function("document.querySelector('#connection').textContent.includes('0 peer')")
   vertical=c.new_page();vertical.add_init_script("Object.defineProperties(window,{screenX:{value:0},screenY:{value:800},outerWidth:{get:()=>innerWidth},outerHeight:{get:()=>innerHeight}})");vertical.goto(base);page.wait_for_function("document.querySelector('#connection').textContent.includes('bottom')");page.mouse.move(650,580);page.mouse.down();page.mouse.move(650,750);page.mouse.up();page.wait_for_function("document.querySelector('#telemetry').textContent.includes('Sent 2')");vertical.wait_for_function("document.querySelector('#telemetry').textContent.includes('Received 1')");vertical.close();page.wait_for_function("document.querySelector('#connection').textContent.includes('0 peer')")
  assert not errors,errors
  page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(200);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),name+' horizontal overflow'
  # Validate rendered controls at the phone breakpoint; intentionally tiny pixel
  # cells and color swatches are excluded from the general target-size contract.
  assert page.evaluate('''() => [...document.querySelectorAll('button:not(#grid button):not(#palette button), select')].filter(e=>e.getClientRects().length && getComputedStyle(e).visibility!=='hidden').every(e=>{const r=e.getBoundingClientRect();return r.width>0 && r.height>=38 && r.left>=-1 && r.right<=innerWidth+1})'''), 'Mobile controls clipped or too small'
  page.screenshot(path='screenshot-mobile.jpg',type='jpeg',quality=88,full_page=True)
  for width,height in [(320,700),(768,1024),(1024,768),(1440,900)]:
   page.set_viewport_size({'width':width,'height':height});page.wait_for_timeout(80);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),name+' overflow at '+str(width)
  page.locator('#compact').click();assert page.locator('#guidance').is_hidden();page.locator('#compact').click();assert page.locator('#guidance').is_visible()
  assert not errors,errors
  print(name,'browser smoke PASS',flush=True);c.close()
 b.close()
