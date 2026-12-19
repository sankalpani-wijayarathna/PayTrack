import { useAuth } from '../auth';
import { useStore } from '../store';
import { PageHead } from '../components/ui';
import { PayslipList } from '../components/Payslip';

export const Payslips = () => { const { payroll } = useStore(); return <><PageHead title="Payslips" /><PayslipList records={payroll} /></>; };
export const MyPayslips = () => { const { user } = useAuth(); const { payroll } = useStore(); return <><PageHead title="My payslips" /><PayslipList records={payroll.filter((p) => p.empId === user.empId)} /></>; };
