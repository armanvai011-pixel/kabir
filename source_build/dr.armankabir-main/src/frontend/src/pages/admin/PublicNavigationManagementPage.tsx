import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { publicNavigationService } from "@/services/publicNavigation";
import type { PublicNavigationItem } from "@/types/publicNavigation";
import { toast } from "sonner";

export default function PublicNavigationManagementPage() {
  const [items,setItems]=useState<PublicNavigationItem[]>([]);
  const [settings,setSettings]=useState<Record<string,unknown>>({});
  const [versions,setVersions]=useState<Array<{id:number;version_number:number;status:string;created_at:string;published_at:string|null}>>([]);
  const [audit,setAudit]=useState<unknown[]>([]);
  const [loading,setLoading]=useState(true);
  const [dragIndex,setDragIndex]=useState<number|null>(null);
  const [revision,setRevision]=useState(0);

  const load=async()=>{setLoading(true);try{const data=await publicNavigationService.adminList();setItems(data.items.map((item,index)=>({...item,temp_id:item.temp_id??`db-${item.id ?? index}`})));setSettings(data.settings);setRevision(data.draft_revision??0);setVersions(data.versions);setAudit(data.audit);}catch(e){toast.error(e instanceof Error?e.message:"Could not load public navigation.");}finally{setLoading(false);}};
  useEffect(()=>{void load();},[]);

  const update=(identity:string,patch:Partial<PublicNavigationItem>)=>{
    setItems((current)=>current.map((item)=>item.temp_id===identity?{...item,...patch}:item));
  };
  const add=()=>{
    const tempId=`temp-${crypto.randomUUID()}`;
    setItems((current)=>[...current,{temp_id:tempId,menu_key:`custom_${current.length+1}`,label_en:"New menu",label_bn:"নতুন মেনু",destination_type:"section",destination_value:"top",display_order:current.length+1,is_active:1,show_desktop:1,show_mobile:1}]);
  };
  const remove=async(item:PublicNavigationItem)=>{
    if(!window.confirm("Delete this item from the draft?"))return;
    if(!item.id){setItems((current)=>current.filter((entry)=>entry.temp_id!==item.temp_id));return;}
    try{await publicNavigationService.deleteItem(item.id);setItems((current)=>current.filter((entry)=>entry.id!==item.id));toast.success("Item deleted.");}catch(e){toast.error(e instanceof Error?e.message:"Could not delete item.");}
  };
  const save=async()=>{try{const result=await publicNavigationService.save({items,settings,revision});setRevision(result.revision);await load();toast.success("Draft saved.");}catch(e){toast.error(e instanceof Error?e.message:"Could not save draft.");}};
  const preview=async()=>{
    try{
      await publicNavigationService.save({items,settings,revision});
      sessionStorage.setItem("publicNavigationDraftPreview",JSON.stringify({items,settings}));
      window.open("/?nav_preview=1","_blank","noopener,noreferrer");
      await load();
    }catch(e){toast.error(e instanceof Error?e.message:"Could not preview draft.");}
  };
  const publish=async()=>{if(!window.confirm("Publish this public navigation configuration?"))return;try{await publicNavigationService.publish();toast.success("Navigation published.");await load();}catch(e){toast.error(e instanceof Error?e.message:"Could not publish.");}};
  const rollback=async(versionId:number)=>{if(!window.confirm("Restore this published version?"))return;try{await publicNavigationService.rollback(versionId);toast.success("Version restored.");await load();}catch(e){toast.error(e instanceof Error?e.message:"Could not restore version.");}};
  const setting=(key:string,value:unknown)=>setSettings((current)=>({...current,[key]:value}));
  const move=(index:number,direction:-1|1)=>{
    setItems((current)=>{const next=[...current];const target=index+direction;if(target<0||target>=next.length)return current;[next[index],next[target]]=[next[target],next[index]];return next.map((item,i)=>({...item,display_order:i+1}));});
  };
  const dropAt=(targetIndex:number)=>{
    if(dragIndex===null||dragIndex===targetIndex)return;
    setItems((current)=>{
      const next=[...current];
      const [moved]=next.splice(dragIndex,1);
      next.splice(targetIndex,0,moved);
      return next.map((item,index)=>({...item,display_order:index+1}));
    });
    setDragIndex(null);
  };

  if(loading)return <div className="p-6 text-sm text-muted-foreground">Loading public navigation…</div>;
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-sm font-medium text-primary">Public Website</p><h1 className="text-2xl font-bold">Public Navigation Management</h1></div>
        <div className="flex gap-2"><Button variant="outline" onClick={()=>void preview()}>Preview draft</Button><Button variant="outline" onClick={()=>void save()}>Save draft</Button><Button onClick={()=>void publish()}>Publish</Button></div>
      </header>

      <Card><CardHeader><CardTitle>Menu items</CardTitle></CardHeader><CardContent className="space-y-3">
        {items.map((item,index)=>(
          <div key={item.temp_id ?? item.id ?? item.menu_key} draggable onDragStart={()=>setDragIndex(index)} onDragOver={(event)=>event.preventDefault()} onDrop={()=>dropAt(index)} className="grid cursor-move gap-3 rounded-lg border p-3 lg:grid-cols-[90px_minmax(150px,1fr)_minmax(150px,1fr)_130px_180px_90px_90px_80px] lg:items-end">
            <div><Label>Key</Label><Input value={item.menu_key} onChange={(e)=>update(item.temp_id ?? `db-${item.id}`,{menu_key:e.target.value})}/></div>
            <div><Label>English</Label><Input value={item.label_en} onChange={(e)=>update(item.temp_id ?? `db-${item.id}`,{label_en:e.target.value})}/></div>
            <div><Label>Bangla</Label><Input value={item.label_bn} onChange={(e)=>update(item.temp_id ?? `db-${item.id}`,{label_bn:e.target.value})}/></div>
            <div><Label>Type</Label><select className="h-10 w-full rounded-md border px-2" value={item.destination_type} onChange={(e)=>update(item.temp_id ?? `db-${item.id}`,{destination_type:e.target.value as PublicNavigationItem["destination_type"]})}><option value="section">Section</option><option value="internal">Internal route</option><option value="external">External URL</option></select></div>
            <div><Label>Destination</Label><Input value={item.destination_value} onChange={(e)=>update(item.temp_id ?? `db-${item.id}`,{destination_value:e.target.value})}/></div>
            <div className="space-y-1"><Label>Active</Label><Switch checked={Boolean(Number(item.is_active))} onCheckedChange={(checked)=>update(item.temp_id ?? `db-${item.id}`,{is_active:checked?1:0})}/></div>
            <div className="space-y-1"><Label>Desktop</Label><Switch checked={Boolean(Number(item.show_desktop))} onCheckedChange={(checked)=>update(item.temp_id ?? `db-${item.id}`,{show_desktop:checked?1:0})}/></div>
            <div className="space-y-1"><Label>Mobile</Label><Switch checked={Boolean(Number(item.show_mobile))} onCheckedChange={(checked)=>update(item.temp_id ?? `db-${item.id}`,{show_mobile:checked?1:0})}/><div className="flex gap-1"><Button size="sm" variant="outline" disabled={index===0} onClick={()=>move(index,-1)}>↑</Button><Button size="sm" variant="outline" disabled={index===items.length-1} onClick={()=>move(index,1)}>↓</Button><Button size="sm" variant="destructive" onClick={()=>void remove(item)}>×</Button></div></div>
          </div>
        ))}
        <Button variant="outline" onClick={add}>Add menu item</Button>
      </CardContent></Card>

      <Card><CardHeader><CardTitle>Right-side actions and emergency contacts</CardTitle></CardHeader><CardContent className="grid gap-4 md:grid-cols-2">
        {[
          ["appointment","Appointment","appointment_enabled"],["emergency","Emergency","emergency_enabled"],["staff_login","Staff Login","staff_login_enabled"],["admin_login","Admin Login","admin_login_enabled"],
        ].map(([prefix,title,key])=>(
          <div key={prefix} className="space-y-2 rounded-lg border p-3"><div className="flex items-center justify-between"><Label>{title}</Label><Switch checked={settings[key]===true||settings[key]==="1"||settings[key]===1} onCheckedChange={(checked)=>setting(key,checked)}/></div>
            <Input placeholder={`${title} English`} value={String(settings[`${prefix}_label_en`]??"")} onChange={(e)=>setting(`${prefix}_label_en`,e.target.value)} />
            <Input placeholder={`${title} Bangla`} value={String(settings[`${prefix}_label_bn`]??"")} onChange={(e)=>setting(`${prefix}_label_bn`,e.target.value)} />
            {prefix==="appointment"&&<Input placeholder="Appointment URL" value={String(settings.appointment_url??"")} onChange={(e)=>setting("appointment_url",e.target.value)}/>}
            {prefix==="emergency"&&<><Input placeholder="Emergency phone (+880...)" value={String(settings.emergency_phone??"")} onChange={(e)=>setting("emergency_phone",e.target.value)}/><Input placeholder="Emergency WhatsApp (+880...)" value={String(settings.emergency_whatsapp??"")} onChange={(e)=>setting("emergency_whatsapp",e.target.value)}/></>}
            {(prefix==="staff_login"||prefix==="admin_login")&&<Input placeholder="Login URL" value={String(settings[`${prefix}_url`]??"")} onChange={(e)=>setting(`${prefix}_url`,e.target.value)}/>}
          </div>
        ))}
      </CardContent></Card>

      <Card><CardHeader><CardTitle>Published versions</CardTitle></CardHeader><CardContent className="space-y-2">{versions.map((version)=><div key={version.id} className="flex items-center justify-between rounded border p-3 text-sm"><span>Version {version.version_number} · {version.status} · {version.published_at??version.created_at}</span>{version.status==="archived"&&<Button size="sm" variant="outline" onClick={()=>void rollback(version.id)}>Restore</Button>}</div>)}</CardContent></Card>
      <Card><CardHeader><CardTitle>Audit history</CardTitle></CardHeader><CardContent><pre className="max-h-64 overflow-auto text-xs">{JSON.stringify(audit,null,2)}</pre></CardContent></Card>
    </div>
  );
}
